import { db } from "@/lib/db";
import { Product } from "@/lib/format";
import { Price, Grid, Section } from "@/components/store/catalog";
import { Buy, Gallery } from "@/components/store/buy";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
type Props = { params: Promise<{ slug: string }> };
const get = cache((slug: string) =>
  db(
    null,
    async (sql) =>
      (await sql<Product[]>`select * from catalog where slug=${slug}`)[0],
  ),
);
export async function generateMetadata({ params }: Props) {
  return { title: (await get((await params).slug))?.name };
}
export default async function Detail({ params }: Props) {
  const p = await get((await params).slug);
  if (!p) notFound();
  const related = await db(
    null,
    (sql) =>
      sql<
        Product[]
      >`select * from catalog where category_slug=${p.category_slug} and id<>${p.id} order by name limit 5`,
  );
  return (
    <>
      <nav className="crumb">
        <Link href="/">Beranda</Link> / <Link href="/products">Produk</Link> /{" "}
        {p.name}
      </nav>
      <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
        <Gallery images={p.images} name={p.name} />
        <section className="stack">
          <Link href={"/products?category=" + p.category_slug} className="link">
            {p.category}
          </Link>
          <h1>{p.name}</h1>
          <div className="text-2xl text-primary">
            <Price p={p} />
          </div>
          <p className="whitespace-pre-line">{p.description}</p>
          <hr />
          <h3>Spesifikasi</h3>
          <p className="whitespace-pre-line">{p.specifications}</p>
          <p className="muted">
            Berat {p.weight} g · SKU {p.sku}
          </p>
          <Buy id={p.id} stock={p.stock} />
        </section>
      </div>
      {related.length > 0 && (
        <>
          <Section
            name="Produk Terkait"
            href={"/products?category=" + p.category_slug}
          />
          <Grid items={related} />
        </>
      )}
    </>
  );
}
