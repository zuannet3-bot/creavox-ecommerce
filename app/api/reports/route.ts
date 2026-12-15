import { user } from "@/lib/auth";
import { report } from "@/lib/reports";
import { date, statuses } from "@/lib/format";
export async function GET(req: Request) {
  const u = await user();
  if (u?.role !== "admin") return new Response(null, { status: 403 });
  const { orders } = await report(
    u.id,
    Object.fromEntries(new URL(req.url).searchParams),
  );
  const csv = [
    [
      "Nomor",
      "Tanggal WIB",
      "Pesanan",
      "Pembayaran",
      "Mode",
      "Unit terjual",
      "Total IDR",
      "Pendapatan IDR",
    ],
    ...orders.map((o) => [
      o.order_number,
      date(o.paid_at || o.created_at),
      statuses[o.status],
      statuses[o.payment],
      o.mode,
      o.payment === "paid" ? o.units : 0,
      o.total_amount,
      o.payment === "paid" ? o.total_amount : 0,
    ]),
  ]
    .map((row) =>
      row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(","),
    )
    .join("\r\n");
  return new Response("\ufeff" + csv, {
    headers: {
      "Content-Type": "text/csv;charset=utf-8",
      "Content-Disposition": "attachment; filename=penjualan-creavox.csv",
      "Cache-Control": "private,no-store",
    },
  });
}
