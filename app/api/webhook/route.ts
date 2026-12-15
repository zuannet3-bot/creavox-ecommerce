import { internal } from "@/lib/db";
import { payment } from "@/lib/payments";
import { signature } from "@/lib/gateway";
export async function POST(req: Request) {
  try {
    const data = await req.json();
    if (!signature(data, process.env.MIDTRANS_SERVER_KEY || ""))
      return new Response(null, { status: 403 });
    const [o] =
      await internal()`select id,total_amount from orders where order_number=${data.order_id}`;
    if (
      !o ||
      Number(o.total_amount) !== Number(data.gross_amount) ||
      (data.currency && data.currency !== "IDR")
    )
      return new Response(null, { status: 400 });
    await payment(o.id, null, "webhook");
    return Response.json({ ok: true });
  } catch {
    return new Response(null, { status: 503 });
  }
}
