import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShieldCheck, PackageCheck, Truck } from "lucide-react";
import { db, shop } from "@/lib/db";
import { Product } from "@/lib/format";
import { Grid, Section } from "@/components/store/catalog";
import { Button } from "@/components/ui/button";
export default async function Home() {
  const { categories, content: c, settings: s } = await shop();
  const { featured, latest, banners } = await db(null, async (sql) => ({
    featured: await sql<
      Product[]
    >`select * from catalog where is_featured order by created_at desc limit 5`,
    latest: await sql<
      Product[]
    >`select * from catalog order by created_at desc limit 5`,
    banners: await sql`select * from banners order by position,id`,
  }));
  const parts = c.headline.match(/^(.*?)(Tanpa Batas\.)$/);
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">{s.tagline}</p>
          <h1>
            {parts ? (
              <>
                {parts[1]}
                <em>{parts[2]}</em>
              </>
            ) : (
              c.headline
            )}
          </h1>
          <p>{c.subtitle}</p>
          <Button asChild>
            <Link href="/products">
              {c.cta}
              <ArrowRight size={19} />
            </Link>
          </Button>
        </div>
        <div className="hero-art">
          <div className="rings" />
          <div className="dots" />
          <div className="brackets" />
          <Image
            priority
            width={1100}
            height={734}
            src={c.hero_image}
            alt="Kamera pilihan CREAVOX"
          />
        </div>
      </section>
      <Section name="Belanja per Kategori" />
      <div className="categories">
        {categories.map((k) => (
          <Link key={k.id} href={"/products?category=" + k.slug}>
            <Image width={110} height={110} src={k.image} alt={k.name} />
            {k.name
              .replace("Mikrofon dan Audio", "Mikrofon")
              .replace(" dan Monopod", "")
              .replace(" dan Stabilizer", "")
              .replace(" Kreator", "")}
          </Link>
        ))}
      </div>
      <Section name="Produk Unggulan" href="/products?featured=1" />
      <Grid items={featured} />
      {banners.map((b) => (
        <section className="promo" key={b.id}>
          <div>
            <h2>{b.title}</h2>
            <p>{b.subtitle}</p>
            <Button asChild>
              <Link href={b.href}>
                {b.button}
                <ArrowRight size={16} />
              </Link>
            </Button>
          </div>
          <Image width={200} height={200} alt={b.title} src={b.image} />
        </section>
      ))}
      <Section name="Produk Terbaru" href="/products?sort=new" />
      <Grid items={latest} />
      <section className="benefits">
        {c.benefits.split("|").map((t: string, i: number) => {
          const Icon = [PackageCheck, ShieldCheck, Truck][i % 3];
          return (
            <div key={i}>
              <Icon />
              {t}
            </div>
          );
        })}
      </section>
    </>
  );
}
