import Image from "next/image";
import Link from "next/link";
import { money, Product } from "@/lib/format";
import { ChevronRight } from "lucide-react";
export function Price({ p }: { p: Product }) {
  return (
    <div className="flex flex-wrap gap-x-2 items-center">
      <b>{money(p.effective)}</b>
      {p.price > p.effective && (
        <del className="text-slate-500 text-xs">{money(p.price)}</del>
      )}
    </div>
  );
}
export function Section({
  name,
  href = "/products",
}: {
  name: string;
  href?: string;
}) {
  return (
    <div className="section-title">
      <h2>{name}</h2>
      <Link href={href}>
        Lihat Semua <ChevronRight size={17} />
      </Link>
    </div>
  );
}
export function Grid({ items }: { items: Product[] }) {
  return items.length ? (
    <div className="grid-products">
      {items.map((p) => (
        <Link className="product" href={"/products/" + p.slug} key={p.id}>
          <div>
            <Image width={310} height={310} src={p.images[0]} alt={p.name} />
            {p.effective < p.price && (
              <span className="sale">
                -{Math.round(100 - (100 * p.effective) / p.price)}%
              </span>
            )}
          </div>
          <section>
            <small>{p.category}</small>
            <h3>{p.name}</h3>
            <Price p={p} />
            <small className={p.stock ? "text-green-700" : "text-red-600"}>
              {p.stock ? "Tersedia" : "Stok habis"}
            </small>
          </section>
        </Link>
      ))}
    </div>
  ) : (
    <div className="empty">Belum ada produk yang sesuai.</div>
  );
}
