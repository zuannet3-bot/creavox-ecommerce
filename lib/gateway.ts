import { createHash, timingSafeEqual } from "node:crypto";
export function signature(body: Record<string, string>, key: string) {
  if (
    !key ||
    !body.signature_key ||
    !/^([a-f0-9]{128})$/i.test(body.signature_key)
  )
    return false;
  const expected = createHash("sha512")
    .update(body.order_id + body.status_code + body.gross_amount + key)
    .digest();
  return timingSafeEqual(Buffer.from(body.signature_key, "hex"), expected);
}
export function verified(
  data: Record<string, string>,
  order: string,
  total: number,
) {
  if (
    data.order_id !== order ||
    data.currency !== "IDR" ||
    Number(data.gross_amount) !== total ||
    !data.transaction_id
  )
    throw Error("Transaksi tidak cocok");
  switch (data.transaction_status) {
    case "settlement":
      return "paid";
    case "capture":
      return data.fraud_status === "accept" ? "paid" : "pending";
    case "cancel":
      return "cancelled";
    case "expire":
      return "expired";
    case "deny":
    case "failure":
      return "failed";
    default:
      return "pending";
  }
}
