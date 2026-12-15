import { user } from "@/lib/auth";
import { cartItems } from "@/lib/cart";
import { db } from "@/lib/db";
import { money } from "@/lib/format";
import { Heading } from "@/components/ui/shared";
import { Form } from "@/components/ui/forms";
import { Button } from "@/components/ui/button";
import { Summary } from "./summary";
import { Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
export async function Cart({ checkout = false }: { checkout?: boolean }) {
  const u = await user();
  if (checkout && !u) redirect("/login?checkout=1");
  const items = await cartItems(u?.id);
  const shipping =
    checkout && u
      ? await db(u.id, async (sql) => ({
          addresses: await sql<
            { id: string; address: string; recipient: string; phone: string }[]
          >`select id,address,recipient,phone from addresses where user_id=viewer() order by is_primary desc,recipient`,
          methods: await sql<
            { id: string; name: string; cost: number }[]
          >`select id,name,cost from shipping_methods where is_active order by cost desc`,
        }))
      : undefined;
  return (
    <>
      <Heading title={checkout ? "Checkout" : "Keranjang"} />
      {items.length ? (
        <div className="split">
          <section className="stack">
            {checkout && (
              <div className="panel">
                <h3>{u?.full_name}</h3>
                {u?.email} · {u?.phone}
                <p className="link">
                  {process.env.PAYMENT_MODE === "demo"
                    ? "Pembayaran DEMO"
                    : "Midtrans Sandbox"}
                </p>
              </div>
            )}
            {items.map((p) => (
              <div
                className="panel flex gap-4 flex-wrap items-center"
                key={p.id}
              >
                <Image width={92} height={92} alt={p.name} src={p.images[0]} />
                <div className="stack flex-1">
                  <Link className="font-semibold" href={"/products/" + p.slug}>
                    {p.name}
                  </Link>
                  {money(p.effective)} × {p.quantity}
                  {!checkout && (
                    <Form action="cart" id={p.id} label={null} className="row">
                      <div className="flex gap-1 items-center">
                        <Button
                          name="quantity"
                          value={p.quantity - 1}
                          disabled={p.quantity === 1}
                          variant="ghost"
                          aria-label="Kurangi"
                        >
                          −
                        </Button>
                        {p.quantity}
                        <Button
                          name="quantity"
                          value={p.quantity + 1}
                          disabled={p.quantity >= Math.min(p.stock, 99)}
                          variant="ghost"
                          aria-label="Tambah"
                        >
                          +
                        </Button>
                      </div>
                      <Button
                        variant="danger"
                        name="quantity"
                        value="0"
                        aria-label="Hapus"
                      >
                        <Trash2 size={17} />
                      </Button>
                    </Form>
                  )}
                </div>
              </div>
            ))}
          </section>
          <Summary
            items={items}
            uid={u?.id}
            checkout={checkout}
            {...shipping}
            requestId={crypto.randomUUID()}
          />
        </div>
      ) : (
        <div className="empty">
          <h2>Keranjang masih kosong</h2>
          <Button asChild>
            <Link href="/products">Jelajahi Produk</Link>
          </Button>
        </div>
      )}
    </>
  );
}
