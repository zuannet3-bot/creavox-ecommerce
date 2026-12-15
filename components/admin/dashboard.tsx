import {
  Wallet,
  ReceiptText,
  PackageCheck,
  Camera,
  Users,
  Clock,
  Truck,
  PackageMinus,
} from "lucide-react";
import { report } from "@/lib/reports";
import { date, money, statuses } from "@/lib/format";
import { Chart } from "./chart";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Pager } from "@/components/ui/shared";
import { db } from "@/lib/db";
export async function Dashboard({
  uid,
  q,
  full,
}: {
  uid: string;
  q: Record<string, string>;
  full: boolean;
}) {
  const { orders, chart, total, units, top, stats } = await report(uid, q);
  const summary: Record<string, string | number> = {
    Pendapatan: money(total),
    "Total transaksi": orders.length,
    "Produk terjual": units,
  };
  if (!full)
    Object.assign(summary, {
      Produk: stats.products,
      Pelanggan: stats.customers,
      "Menunggu pembayaran": orders.filter(
        (o) => o.status === "pending_payment",
      ).length,
      "Sedang diproses": orders.filter((o) => o.status === "processing").length,
      "Stok rendah (≤5)": stats.low,
    });
  const icons = [
    Wallet,
    ReceiptText,
    PackageCheck,
    Camera,
    Users,
    Clock,
    Truck,
    PackageMinus,
  ];
  const page = full ? Math.max(1, parseInt(q.page) || 1) : 1;
  return (
    <div className="stack">
      <form className="flex gap-3 flex-wrap items-end">
        {full && (
          <>
            <label>
              Dari
              <input type="date" name="from" defaultValue={q.from} />
            </label>
            <label>
              Sampai
              <input type="date" name="to" defaultValue={q.to} />
            </label>
            <label>
              Status
              <select name="status" defaultValue={q.status}>
                <option value="">Semua</option>
                {Object.entries(statuses)
                  .slice(0, 7)
                  .map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
              </select>
            </label>
          </>
        )}
        <label>
          Periode
          <select name="period" defaultValue={q.period}>
            <option value="day">Harian</option>
            <option value="month">Bulanan</option>
          </select>
        </label>
        <Button>Terapkan</Button>
        {full && (
          <Button variant="outline" asChild>
            <a href={"/api/reports?" + new URLSearchParams(q)}>Ekspor CSV</a>
          </Button>
        )}
      </form>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Object.entries(summary).map(([k, v], i) => {
          const Icon = icons[i];
          return (
            <div className="panel" key={k}>
              <div className="row mb-3">
                <p className="muted font-medium">{k}</p>
                <span className="bg-blue-50 text-primary p-2 rounded-xl">
                  <Icon size={19} />
                </span>
              </div>
              <strong className="text-xl">{v}</strong>
            </div>
          );
        })}
      </div>
      <div className="split">
        <div className="panel stack">
          <h3>Penjualan {q.period === "month" ? "bulanan" : "harian"}</h3>
          {chart.length ? (
            <Chart data={chart} />
          ) : (
            <p className="empty">Belum ada pembayaran berhasil.</p>
          )}
        </div>
        <div className="panel stack">
          <h3>Produk terlaris</h3>
          {!top.length && "Belum ada penjualan."}
          {top.map((p) => (
            <div className="row" key={p.product_name}>
              {p.product_name}
              <b>{p.n} unit</b>
            </div>
          ))}
        </div>
      </div>
      <div className="panel stack">
        <h3>Transaksi terbaru</h3>
        {!orders.length && "Belum ada transaksi."}
        {orders.slice((page - 1) * 12, full ? page * 12 : 5).map((o) => (
          <Link className="row" key={o.id} href={"/admin/orders?id=" + o.id}>
            <span className="link">{o.order_number}</span>
            {date(o.paid_at || o.created_at)} · {statuses[o.status]} ·{" "}
            {o.mode.toUpperCase()}
            <b>{money(o.total_amount)}</b>
          </Link>
        ))}
        {full && <Pager page={page} total={orders.length} params={q} />}
      </div>
    </div>
  );
}
export async function Customers({
  uid,
  q,
}: {
  uid: string;
  q: Record<string, string>;
}) {
  const page = Math.max(1, parseInt(q.page) || 1);
  const rows = await db(
    uid,
    (sql) =>
      sql`select c.*,count(*) over() total,(select count(*) from orders where user_id=c.id) n from profiles c where role='customer' order by created_at desc limit 12 offset ${(page - 1) * 12}`,
  );
  return (
    <div className="stack">
      {!rows.length && <div className="empty">Belum ada pelanggan.</div>}
      {rows.map((c) => (
        <div className="panel row" key={c.id}>
          <div>
            <h3>{c.full_name}</h3>
            {c.email} · {c.phone}
            <p className="muted">Terdaftar {date(c.created_at)}</p>
          </div>
          <Link href={"/admin/orders?customer=" + c.id} className="link">
            Riwayat · {c.n} transaksi
          </Link>
        </div>
      ))}
      <Pager page={page} total={rows[0]?.total || 0} params={q} />
    </div>
  );
}
