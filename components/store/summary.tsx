"use client";
import { money, Product } from "@/lib/format";
import { Form } from "@/components/ui/forms";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState } from "react";
type Method = { name: string; id: string; cost: number };
export function Summary({
  items,
  checkout,
  uid,
  addresses,
  methods = [],
  requestId,
}: {
  items: Product[];
  checkout?: boolean;
  uid?: string;
  addresses?: {
    recipient: string;
    address: string;
    id: string;
    phone: string;
  }[];
  methods?: Method[];
  requestId?: string;
}) {
  const [index, set] = useState(0);
  const subtotal = items.reduce((n, p) => n + p.price * p.quantity, 0),
    net = items.reduce((n, p) => n + p.effective * p.quantity, 0),
    shipping = methods[index]?.cost || 0,
    total = net + shipping;
  const invalid = items.some((p) => p.quantity > p.stock);
  const summary = (
    <>
      <h3>Ringkasan Belanja</h3>
      <div className="row">
        Subtotal<span>{money(subtotal)}</span>
      </div>
      <div className="row">
        Potongan harga<span>− {money(subtotal - net)}</span>
      </div>
      {checkout && (
        <div className="row">
          Ongkos kirim<span>{money(shipping)}</span>
        </div>
      )}
      <hr />
      <div className="row font-bold text-base">
        Total<span>{money(total)}</span>
      </div>
      {invalid && (
        <p className="text-red-600">
          Jumlah melebihi stok. Perbarui keranjang.
        </p>
      )}
    </>
  );
  return checkout ? (
    <Form
      action="checkout"
      className="panel stack"
      label="Buat Pesanan"
      disabled={invalid || !addresses?.length || !methods.length}
    >
      <label>
        Alamat pengiriman
        <select name="address" required>
          {addresses?.map((a) => (
            <option key={a.id} value={a.id}>
              {a.recipient} · {a.phone} · {a.address}
            </option>
          ))}
        </select>
      </label>
      <Link className="link" href="/profile/addresses?checkout=1">
        {addresses?.length
          ? "Kelola alamat"
          : "Tambahkan alamat terlebih dahulu"}
      </Link>
      <label>
        Ekspedisi
        <select
          name="method"
          required
          onChange={(e) => set(e.target.selectedIndex)}
        >
          {methods.map((m) => (
            <option value={m.id} key={m.id}>
              {m.name} · {money(m.cost)}
            </option>
          ))}
        </select>
      </label>
      <small>Layanan dan tarif merupakan simulasi akademik.</small>
      {summary}
      <input type="hidden" name="total" value={total} />
      <input type="hidden" name="request" value={requestId} />
    </Form>
  ) : (
    <section className="panel stack">
      {summary}
      {!invalid && (
        <Button asChild>
          <Link href={uid ? "/checkout" : "/login?checkout=1"}>
            {uid ? "Lanjut Checkout" : "Masuk untuk Checkout"}
          </Link>
        </Button>
      )}
    </section>
  );
}
