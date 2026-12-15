import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { date, money, statuses } from "@/lib/format";
import { reconcile } from "@/lib/payments";
import { Form } from "./ui/forms";
import { Heading, Pager } from "./ui/shared";
import { Button } from "./ui/button";
import { Snap } from "./store/snap";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
export async function Orders({
  admin = false,
  q = {},
  id,
  mode = "orders",
}: {
  admin?: boolean;
  q?: Record<string, string>;
  id?: string;
  mode?: string;
}) {
  const u = await requireUser(admin);
  if (!admin) await reconcile(u.id);
  const page = Math.max(1, parseInt(q.page) || 1);
  if (id && !z.uuid().safeParse(id).success) notFound();
  const { rows, items, total } = await db(u.id, async (sql) => {
    const filter = sql`where true ${admin ? sql`` : sql`and o.user_id=viewer()`} ${id ? sql`and o.id=${id}` : sql``}
${admin && q.customer ? sql`and o.user_id::text=${String(q.customer)}` : sql``}
${q.status ? sql`and o.status=${String(q.status)}` : sql``}
${q.q ? sql`and (o.order_number ilike ${"%" + q.q + "%"} or c.full_name ilike ${"%" + q.q + "%"})` : sql``}`;
    const rows =
      await sql`select o.*,p.status payment,p.paid_at,p.mode,p.snap_token is not null started,p.payment_method,p.transaction_id,p.id payment_id,p.review,s.status shipment,s.tracking,s.carrier,c.full_name,c.email,c.phone from orders o join profiles c on c.id=o.user_id join payments p on p.order_id=o.id join shipments s on s.order_id=o.id ${filter} order by o.created_at desc limit 12 offset ${id ? 0 : (page - 1) * 12}`;
    return {
      rows,
      items: id
        ? await sql`select * from order_items where order_id=${id}`
        : [],
      total: (
        await sql`select count(*)::int n from orders o join profiles c on c.id=o.user_id ${filter}`
      )[0].n,
    };
  });
  if (id && !rows.length) notFound();
  return (
    <div className="stack">
      {!admin && (
        <Heading
          title={
            id
              ? mode === "payment"
                ? "Pembayaran"
                : "Detail Pesanan"
              : "Pesanan Saya"
          }
          parent={id ? ["Pesanan", "/orders"] : ["Akun", "/profile"]}
        />
      )}
      {admin && !id && (
        <form className="flex flex-wrap gap-2">
          <div className="flex-1 min-w-44">
            <input
              name="q"
              aria-label="Cari pesanan"
              placeholder="Nomor pesanan atau pelanggan"
              defaultValue={q.q}
            />
          </div>
          <div>
            <select name="status" aria-label="Status" defaultValue={q.status}>
              <option value="">Semua status</option>
              {Object.entries(statuses)
                .slice(0, 7)
                .map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
            </select>
          </div>
          <Button>Cari</Button>
        </form>
      )}
      {!rows.length && <div className="empty">Belum ada pesanan.</div>}
      {rows.map((o) => (
        <article className="panel stack" key={o.id}>
          <div className="row">
            <h3>{o.order_number}</h3>
            <b className="text-primary">{statuses[o.status]}</b>
          </div>
          <div className="row">
            <span>
              {date(o.created_at)} · {o.full_name}
            </span>
            <b>{money(o.total_amount)}</b>
          </div>
          <div className="row">
            <span>
              Pembayaran · {o.mode.toUpperCase()} · {statuses[o.payment]}
            </span>
            <span>
              {o.carrier} · {statuses[o.shipment]}{" "}
              {o.tracking && " · Resi " + o.tracking}
            </span>
          </div>
          {(id || mode === "payments") && (
            <p className="muted">
              Transaksi {o.payment_id} ·{" "}
              {o.payment_method || "Metode belum dipilih"} ·{" "}
              {o.paid_at ? date(o.paid_at) : "Belum lunas"} · Referensi{" "}
              {o.transaction_id || "—"}
            </p>
          )}
          {o.review && (
            <p className="text-red-600">
              Pembayaran terlambat. Perlu pemeriksaan administrator sebelum
              pengembalian dana.
            </p>
          )}
          {!id ? (
            <Link
              className="link"
              href={
                admin ? "/admin/" + mode + "?id=" + o.id : "/orders/" + o.id
              }
            >
              Lihat detail
            </Link>
          ) : (
            <>
              <hr />
              {items.map((i) => (
                <div className="row" key={i.id}>
                  {i.product_name} × {i.quantity}
                  <b>{money(i.subtotal)}</b>
                </div>
              ))}
              <div className="row">
                Subtotal {money(o.subtotal)} · Diskon {money(o.discount)} ·
                Ongkir {money(o.shipping_cost)}
              </div>
              <hr />
              <p>
                {o.shipping_address.recipient} · {o.shipping_address.phone}
                <br />
                {o.shipping_address.address}
              </p>
              {admin && (
                <p>
                  {o.email} · {o.phone}
                </p>
              )}
              {o.status === "pending_payment" && (
                <p>Batas pembayaran {date(o.expires_at)}</p>
              )}
              {!admin && o.status === "pending_payment" && (
                <div className="flex gap-3 flex-wrap">
                  {mode !== "payment" ? (
                    <Button asChild>
                      <Link href={"/payment/" + o.id}>
                        Lanjutkan Pembayaran
                      </Link>
                    </Button>
                  ) : o.mode === "demo" ? (
                    <Form
                      action="demo"
                      id={o.id}
                      label="Bayar DEMO (simulasi)"
                    />
                  ) : (
                    <Snap id={o.id} />
                  )}
                  <Form
                    action="sync"
                    id={o.id}
                    label="Periksa status"
                    variant="outline"
                  />
                  {!o.started && (
                    <Form
                      action="cancel"
                      id={o.id}
                      confirm="Batalkan pesanan dan lepaskan stok?"
                      label="Batalkan Pesanan"
                      variant="danger"
                    />
                  )}
                </div>
              )}
              {admin &&
                ["paid", "processing", "shipped"].includes(o.status) && (
                  <Form
                    action="fulfill"
                    id={o.id}
                    label={
                      o.status === "paid"
                        ? "Konfirmasi ekspedisi dan proses"
                        : o.status === "processing"
                          ? "Kirim Pesanan"
                          : "Selesaikan Pesanan"
                    }
                  >
                    <input
                      type="hidden"
                      name="status"
                      value={
                        o.status === "paid"
                          ? "processing"
                          : o.status === "processing"
                            ? "shipped"
                            : "completed"
                      }
                    />
                    {o.status === "processing" && (
                      <label>
                        Nomor resi atau kode pengambilan
                        <input name="tracking" required minLength={2} />
                      </label>
                    )}
                  </Form>
                )}
              <Link
                className="link"
                href={admin ? "/admin/" + mode : "/orders"}
              >
                Kembali ke daftar
              </Link>
            </>
          )}
        </article>
      ))}
      {!id && <Pager page={page} total={total} params={q} />}
    </div>
  );
}
