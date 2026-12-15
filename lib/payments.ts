import { internal, Notice } from "./db";
import { verified } from "./gateway";
export function paymentMode() {
  if (process.env.PAYMENT_MODE === "demo") return "demo";
  if (
    process.env.PAYMENT_MODE !== "sandbox" ||
    !process.env.MIDTRANS_SERVER_KEY ||
    !process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY
  )
    throw new Notice("Konfigurasi pembayaran belum lengkap.");
  return "sandbox";
}
async function gateway(path: string, body?: object) {
  const key = process.env.MIDTRANS_SERVER_KEY;
  if (!key) throw new Notice("Midtrans belum dikonfigurasi.");
  const response = await fetch(
    path.startsWith("/snap")
      ? "https://app.sandbox.midtrans.com" + path
      : "https://api.sandbox.midtrans.com/v2/" + path,
    {
      method: body ? "POST" : "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: "Basic " + Buffer.from(key + ":").toString("base64"),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    },
  );
  const data = await response.json();
  if (!response.ok && response.status !== 404)
    throw new Notice("Midtrans belum dapat memproses permintaan.");
  return data;
}
export async function payment(id: string, uid: string | null, action: string) {
  // Kunci pesanan menyerialkan webhook, pengecekan manual, dan cron.
  return internal().begin(async (sql) => {
    const [o] =
      await sql`select o.*,p.mode,p.snap_token from orders o join payments p on p.order_id=o.id where o.id=${id} and (${uid}::uuid is null or o.user_id=${uid}) for update of o`;
    if (!o) throw new Notice("Pesanan tidak ditemukan.");
    if (o.status !== "pending_payment" && action !== "webhook") return {};
    const left = +o.expires_at - Date.now();
    const total = Number(o.total_amount);
    let result = "pending",
      ref = null,
      method = null;
    if (o.mode === "demo") {
      if (action === "webhook" || paymentMode() !== "demo")
        throw new Notice("Mode DEMO tidak aktif.");
      result =
        left <= 0
          ? "expired"
          : action === "demo"
            ? "paid"
            : action === "cancel"
              ? "cancelled"
              : "pending";
      method = "DEMO";
      ref = "DEMO-" + o.order_number;
    } else if (!o.snap_token && action !== "webhook") {
      if (left <= 0) result = "expired";
      else if (action === "cancel") result = "cancelled";
      else if (action === "pay") {
        if (paymentMode() !== "sandbox" || left < 61000)
          throw new Notice("Waktu pembayaran hampir habis.");
        const snap = await gateway("/snap/v1/transactions", {
          transaction_details: {
            order_id: o.order_number,
            gross_amount: total,
          },
          expiry: { unit: "minutes", duration: Math.floor(left / 60000) },
        });
        if (!snap.token) throw new Notice("Token pembayaran belum tersedia.");
        await sql`update payments set snap_token=${snap.token} where order_id=${id}`;
        return { token: snap.token as string };
      }
    } else if (action === "pay" && left > 0 && paymentMode() === "sandbox")
      return { token: o.snap_token as string };
    else {
      if (action === "cancel")
        throw new Notice(
          "Pembayaran sudah dibuka. Tunggu konfirmasi Midtrans.",
        );
      const data = await gateway(o.order_number + "/status");
      // Snap dapat belum memiliki transaksi Core API bila metode belum dipilih.
      if (String(data.status_code) === "404" && action !== "webhook")
        result = left < -300000 ? "expired" : "pending";
      else {
        result = verified(data, o.order_number, total);
        ref = data.transaction_id;
        method = data.payment_type || "Midtrans";
      }
    }
    if (left <= 0 && result === "pending")
      await sql`update orders set updated_at=now() where id=${id}`;
    await sql`select settle(${id},${result},${ref},${method})`;
    return {
      message:
        result === "pending"
          ? "Pembayaran masih menunggu konfirmasi."
          : "Status pesanan diperbarui.",
    };
  });
}
export async function reconcile(uid: string | null) {
  const due =
    await internal()`select id from orders where status='pending_payment' and expires_at<=now() and (${uid}::uuid is null or user_id=${uid}) order by updated_at limit 20`;
  const results = await Promise.allSettled(
    due.map((o) => payment(o.id, uid, "sync")),
  );
  return {
    checked: due.length,
    failed: results.filter((x) => x.status === "rejected").length,
  };
}
