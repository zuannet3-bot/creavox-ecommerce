"use client";
import Image from "next/image";
import { useState } from "react";
import { Form } from "@/components/ui/forms";
import { Button } from "@/components/ui/button";
import { Minus, Plus, ShoppingCart } from "lucide-react";
export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, set] = useState(0);
  return (
    <section>
      <div className="bg-slate-50 rounded-2xl p-8">
        <Image
          src={images[i]}
          priority
          width={480}
          height={480}
          className="mx-auto mix-blend-multiply max-h-96 object-contain"
          alt={name}
        />
      </div>
      {images.length > 1 && (
        <div className="flex flex-wrap gap-3 mt-4">
          {images.map((src, n) => (
            <button
              key={src}
              onClick={() => set(n)}
              className={
                "rounded-lg border p-2 " + (n === i ? "border-primary" : "")
              }
            >
              <Image width={62} height={62} src={src} alt={"Foto " + (n + 1)} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
export function Buy({ id, stock }: { id: string; stock: number }) {
  const [n, set] = useState(1);
  if (!stock) return <b>Stok habis</b>;
  return (
    <Form action="add" id={id} label={null}>
      <div className="row">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={() => set(n - 1)}
            disabled={n === 1}
            aria-label="Kurangi"
          >
            <Minus size={16} />
          </Button>
          {n}
          <Button
            type="button"
            variant="ghost"
            disabled={n >= Math.min(stock, 99)}
            onClick={() => set(n + 1)}
            aria-label="Tambah"
          >
            <Plus size={16} />
          </Button>
        </div>
        <span>Stok {stock}</span>
      </div>
      <input type="hidden" name="quantity" value={n} />
      <div className="buy">
        <Button variant="outline">
          <ShoppingCart size={17} />
          Tambah ke Keranjang
        </Button>
        <Button name="buy" value="1">
          Beli Sekarang
        </Button>
      </div>
    </Form>
  );
}
