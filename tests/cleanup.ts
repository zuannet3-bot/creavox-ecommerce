import type { Sql } from "postgres";
// Bersihkan hanya akun sementara yang dibuat pengujian pada klaster lokal.
export async function cleanup(sql: Sql, ids: string[], media: string[]) {
  if (
    process.env.LOCAL_DEMO !== "true" ||
    new URL(process.env.DATABASE_URL!).hostname !== "127.0.0.1"
  )
    throw Error("Hanya lokal");
  if (!ids.length) return;
  await sql.begin(async (tx) => {
    const testUsers =
      await tx`select id from profiles where id in ${tx(ids)} and email like '%@example.test' and full_name='Kreator Uji'`;
    if (testUsers.length !== ids.length) throw Error("Bukan akun uji");
    const orders = await tx`select id from orders where user_id in ${tx(ids)}`;
    for (const o of orders) {
      await tx`update products p set stock=stock+r.quantity from stock_reservations r where r.order_id=${o.id} and r.status<>'released' and r.product_id=p.id`;
      for (const table of [
        "order_items",
        "payments",
        "shipments",
        "stock_reservations",
      ])
        await tx`delete from ${tx(table)} where order_id=${o.id}`;
      await tx`delete from orders where id=${o.id}`;
    }
    await tx`delete from auth.sessions where user_id in ${tx(ids)}`;
    await tx`delete from auth.users where id in ${tx(ids)}`;
    if (media.length) await tx`delete from auth.media where id in ${tx(media)}`;
  });
}
