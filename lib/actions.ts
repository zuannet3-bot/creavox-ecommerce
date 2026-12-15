import { z } from "zod";
import { db, Notice } from "./db";
import { authenticate, user } from "./auth";
import { changeCart } from "./cart";
import { manage } from "./admin";
import { payment, paymentMode } from "./payments";
const phone = z
  .string()
  .trim()
  .regex(/^[+\d][\d -]{6,20}$/);
const name = z.string().trim().min(2).max(100);
export async function act(f: FormData) {
  const action = String(f.get("action"));
  if (
    ["login", "register", "admin-login", "forgot", "reset", "logout"].includes(
      action,
    )
  )
    return authenticate(action, f);
  const u = await user();
  if (action === "cart" || action === "add")
    return changeCart(u?.id, f, action === "add");
  if (!u) throw new Notice("Masuk terlebih dahulu.");
  const uid = u.id;
  const id = () => z.uuid().parse(f.get("id"));
  if (["manage", "remove", "fulfill"].includes(action)) {
    if (u.role !== "admin") throw new Notice("Akses khusus administrator.");
    if (action !== "fulfill") return manage(uid, f, action === "remove");
    const status = z
      .enum(["processing", "shipped", "completed"])
      .parse(f.get("status"));
    const prev = {
      processing: "paid",
      shipped: "processing",
      completed: "shipped",
    }[status];
    await db(uid, async (sql) => {
      const [o] =
        await sql`update orders set status=${status} where id=${id()} and status=${prev} and exists(select from payments where order_id=orders.id and status='paid') returning id`;
      if (!o) throw new Notice("Transisi status tidak diizinkan.");
      const tracking =
        status === "shipped" ? name.parse(f.get("tracking")) : null;
      await sql`update shipments set status=${status},tracking=coalesce(${tracking},tracking) where order_id=${o.id}`;
    });
    return {};
  }
  if (["pay", "demo", "sync", "cancel"].includes(action))
    return payment(id(), uid, action);
  return db(uid, async (sql) => {
    switch (action) {
      case "profile":
        await sql`update profiles set full_name=${name.parse(f.get("full_name"))},phone=${phone.parse(f.get("phone"))} where id=viewer()`;
        return {};
      case "address":
      case "deleteAddress": {
        const addr = f.has("id") ? id() : null;
        if (action === "deleteAddress")
          await sql`delete from addresses where id=${addr} and user_id=viewer()`;
        else {
          const data = {
            recipient: name.parse(f.get("recipient")),
            address: z.string().trim().min(10).max(600).parse(f.get("address")),
            phone: phone.parse(f.get("phone")),
            is_primary: f.has("primary"),
          };
          if (data.is_primary)
            await sql`update addresses set is_primary=false where user_id=viewer()`;
          if (addr) {
            const changed =
              await sql`update addresses set ${sql(data)} where id=${addr} and user_id=viewer() returning id`;
            if (!changed.length) throw new Notice("Alamat tidak ditemukan.");
          } else
            await sql`insert into addresses ${sql({ ...data, user_id: uid })}`;
        }
        return { to: f.has("checkout") ? "/checkout" : "/profile/addresses" };
      }
      case "checkout": {
        const [order] =
          await sql`select checkout(${z.uuid().parse(f.get("address"))},${z.uuid().parse(f.get("method"))},${z.uuid().parse(f.get("request"))},${z.coerce.number().int().positive().parse(f.get("total"))},${paymentMode()}) id`;
        return { to: "/payment/" + order.id, message: "Pesanan dibuat" };
      }
      default:
        throw new Notice("Permintaan tidak dikenali.");
    }
  });
}
