import postgres from "postgres";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
const url = new URL(process.env.DATABASE_URL);
if (process.env.LOCAL_DEMO !== "true" || url.hostname !== "127.0.0.1")
  throw Error("Hanya lokal");
const root = postgres(url.href);
const database = "uji_" + randomUUID().replaceAll("-", "");
await root`create database ${root(database)}`;
url.pathname = "/" + database;
const sql = postgres(url.href, { onnotice: () => {} });
try {
  await sql.unsafe(
    "create schema auth; create table auth.users(id uuid primary key default gen_random_uuid(),email text,raw_user_meta_data jsonb);",
  );
  for (const f of [
    "migrations/001_store",
    "migrations/002_checkout",
    "migrations/004_integrity",
    "seed",
  ])
    await sql.unsafe(
      readFileSync("supabase/" + f + ".sql", "utf8").replace(
        "create role creavox_web nologin;",
        "",
      ),
    );
  const [a, b] =
    await sql`insert into auth.users(email) values('a@example.test'),('b@example.test') returning id`;
  const [p] = await sql`select * from catalog where sku='CV-1009'`;
  assert.equal(p.effective, p.price);
  assert.equal((await sql`select count(*) from catalog`)[0].count, "28");
  await sql`update products set stock=1,discount_price=4000000 where id=${p.id}`;
  await sql`insert into promotion_products(product_id,promotion_id) select ${p.id},id from promotions`;
  assert.equal(
    (await sql`select effective from catalog where id=${p.id}`)[0].effective,
    4000000,
  );
  const [m] = await sql`select id from shipping_methods where cost=0`;
  const as = (u, fn) =>
    sql.begin(async (tx) => {
      await tx`set local role creavox_web`;
      await tx`select set_config('creavox.viewer',${u.id},true)`;
      return fn(tx);
    });
  for (const u of [a, b]) {
    u.key = randomUUID();
    const [addr] =
      await sql`insert into addresses(user_id,address,recipient,phone) values(${u.id},'Rumah','Uji','080000000') returning id`;
    u.addr = addr.id;
    const [cart] =
      await sql`insert into carts(user_id) values(${u.id}) returning id`;
    await sql`insert into cart_items(cart_id,product_id,quantity) values(${cart.id},${p.id},1)`;
  }
  const checkout = (u, expected = 4000000) =>
    as(
      u,
      async (tx) =>
        (
          await tx`select checkout(${u.addr},${m.id},${u.key},${expected},'demo') id`
        )[0].id,
    );
  await assert.rejects(checkout(a, 1), /changed/);
  const stock = async () =>
    (await sql`select stock from products where id=${p.id}`)[0].stock;
  assert.equal(await stock(), 1);
  const results = await Promise.allSettled([checkout(a), checkout(b)]);
  assert.equal(results.filter((x) => x.status === "fulfilled").length, 1);
  const [winner, loser] = results[0].status === "fulfilled" ? [a, b] : [b, a];
  const id = await checkout(winner);
  assert.equal(await stock(), 0);
  assert.equal((await sql`select * from orders`).length, 1);
  assert.equal((await as(loser, (tx) => tx`select * from orders`)).length, 0);
  for (const s of ["cancelled", "cancelled", "paid"])
    await sql`select settle(${id},${s},null,null)`;
  assert.equal(await stock(), 1);
  assert.equal(
    (await sql`select review from payments where order_id=${id}`)[0].review,
    true,
  );
  const expired = await checkout(loser);
  await sql`select settle(${expired},'expired',null,null)`;
  await sql`select settle(${expired},'expired',null,null)`;
  assert.equal(await stock(), 1);
  await sql`insert into cart_items(cart_id,product_id,quantity) select id,${p.id},1 from carts where user_id=${winner.id}`;
  winner.key = randomUUID();
  const paid = await checkout(winner);
  await Promise.all(
    [1, 2].map(() => sql`select settle(${paid},'paid','ref','DEMO')`),
  );
  assert.equal(await stock(), 0);
  await sql`update products set name='Baru',price=4800000 where id=${p.id}`;
  assert.equal(
    (await sql`select product_name from order_items where order_id=${paid}`)[0]
      .product_name,
    p.name,
  );
  console.log(
    "PASSED: migrasi, harga, checkout paralel, idempotensi, RLS, pembatalan, kedaluwarsa, pembayaran terlambat, snapshot.",
  );
} finally {
  await sql.end();
  await root`drop database ${root(database)}`;
  await root.end();
}
