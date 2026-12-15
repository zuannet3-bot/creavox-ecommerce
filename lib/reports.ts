import { db } from "./db";
import { z } from "zod";
export async function report(uid: string, q: Record<string, string>) {
  const from = z.iso.date().safeParse(q.from).data || "2000-01-01",
    to = z.iso.date().safeParse(q.to).data || "9999-12-30";
  const unit = q.period === "month" ? "YYYY-MM" : "YYYY-MM-DD";
  return db(uid, async (sql) => {
    const filter = sql`where (coalesce(p.paid_at,o.created_at) at time zone 'Asia/Jakarta')::date between ${from} and ${to} ${q.status ? sql`and o.status=${String(q.status)}` : sql``}`;
    const orders =
      await sql`select o.order_number,o.status,p.status payment,p.mode,p.paid_at,o.created_at,o.id,o.total_amount,(select sum(quantity)::int from order_items where order_id=o.id) units,to_char(p.paid_at at time zone 'Asia/Jakarta',${unit}) period from orders o join payments p on o.id=p.order_id ${filter} order by coalesce(p.paid_at,o.created_at) desc`;
    const paid = orders.filter((o) => o.payment === "paid");
    const trend = new Map<string, number>();
    for (const order of paid)
      trend.set(
        order.period,
        (trend.get(order.period) || 0) + Number(order.total_amount),
      );
    const top =
      await sql`select i.product_name,sum(i.quantity) n from orders o join payments p on p.order_id=o.id join order_items i on i.order_id=o.id ${filter} and p.status='paid' group by i.product_name order by sum(i.quantity) desc limit 5`;
    const [stats] =
      await sql`select (select count(*) from products) products,(select count(*) from products where stock<=5 and is_active) low,(select count(*) from profiles where role='customer') customers`;
    return {
      orders,
      top,
      stats,
      units: paid.reduce((n, p) => n + p.units, 0),
      total: paid.reduce((n, p) => n + Number(p.total_amount), 0),
      chart: Array.from(trend, ([period, value]) => ({
        period,
        value,
      })).reverse(),
    };
  });
}
