import { cookies } from "next/headers";
import { db, Notice, Tx } from "./db";
import { z } from "zod";
import type { Product } from "./format";
const schema = z.record(z.uuid(), z.int().min(1).max(99));
async function guest() {
  const raw = (await cookies()).get("cv_cart")?.value;
  try {
    return schema.parse(JSON.parse(raw || "{}"));
  } catch {
    return {};
  }
}
async function lockCart(sql: Tx) {
  const [cart] =
    await sql`insert into carts(user_id) values(viewer()) on conflict(user_id) do update set user_id=excluded.user_id returning id`;
  return cart.id as string;
}
export async function merge(uid: string) {
  const items = await guest();
  if (!Object.keys(items).length) return;
  await db(uid, async (sql) => {
    const cart = await lockCart(sql);
    for (const [id, n] of Object.entries(items)) {
      await sql`insert into cart_items(cart_id,product_id,quantity)
 select ${cart},id,least(${n},stock) from catalog where id=${id} and is_active and category_active and stock>0
 on conflict(cart_id,product_id) do update set quantity=least(99,cart_items.quantity+excluded.quantity,(select stock from products where id=${id}))`;
    }
  });
  (await cookies()).delete("cv_cart");
}
export async function cartItems(uid?: string) {
  if (uid)
    return db(
      uid,
      (sql) =>
        sql<
          Product[]
        >`select p.*,i.quantity from cart_items i join carts c on c.id=i.cart_id join catalog p on p.id=i.product_id where c.user_id=viewer() and p.is_active and category_active order by p.name`,
    );
  const items = await guest();
  if (!Object.keys(items).length) return [];
  const products = await db(
    null,
    (sql) =>
      sql<
        Product[]
      >`select * from catalog where id in ${sql(Object.keys(items))} order by name`,
  );
  return products.map((p) => ({ ...p, quantity: items[p.id] }));
}
export async function changeCart(
  uid: string | undefined,
  f: FormData,
  add: boolean,
) {
  const id = z.uuid().parse(f.get("id")),
    n = z.coerce
      .number()
      .int()
      .min(add ? 1 : 0)
      .max(99)
      .parse(f.get("quantity"));
  const items = uid ? {} : await guest();
  await db(uid || null, async (sql) => {
    const cart = uid ? await lockCart(sql) : null;
    const current = cart
      ? (
          await sql`select quantity from cart_items where cart_id=${cart} and product_id=${id}`
        )[0]?.quantity
      : items[id];
    const quantity = n + (add ? current || 0 : 0);
    const [p] =
      await sql`select stock from catalog where id=${id} and is_active and category_active`;
    if (quantity && (!p || quantity > p.stock || quantity > 99))
      throw new Notice("Jumlah melebihi stok atau batas pembelian.");
    if (!cart) {
      if (quantity) items[id] = quantity;
      else delete items[id];
      if (Object.keys(items).length > 50)
        throw new Notice("Keranjang sudah penuh.");
      (await cookies()).set("cv_cart", JSON.stringify(items), {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 604800,
        secure: !!process.env.VERCEL,
      });
    } else if (!quantity)
      await sql`delete from cart_items where cart_id=${cart} and product_id=${id}`;
    else
      await sql`insert into cart_items(cart_id,product_id,quantity) values(${cart},${id},${quantity}) on conflict(cart_id,product_id) do update set quantity=excluded.quantity`;
  });
  return {
    to: f.has("buy")
      ? uid
        ? "/checkout"
        : "/login?checkout=1"
      : add
        ? "/cart"
        : undefined,
    message: add ? "Produk ditambahkan" : "Keranjang diperbarui",
  };
}
