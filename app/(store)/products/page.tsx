import { db, shop } from "@/lib/db";
import { Query, Product } from "@/lib/format";
import { Grid } from "@/components/store/catalog";
import { Drawer } from "@/components/ui/forms";
import { Heading, Pager } from "@/components/ui/shared";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal } from "lucide-react";
import Link from "next/link";
export const metadata = { title: "Katalog Produk" };
export default async function Catalog({
  searchParams,
}: {
  searchParams: Query;
}) {
  const q = await searchParams,
    { categories } = await shop(),
    page = Math.max(1, Math.min(10000, parseInt(q.page) || 1));
  const name = String(q.q || "")
    .trim()
    .slice(0, 100);
  const { items, total } = await db(null, async (sql) => {
    const filter = sql`where strpos(lower(name),lower(${name}))>0 and effective between ${Math.max(0, Number(q.min) || 0)}::numeric and ${q.max ? Number(q.max) || 0 : 2147483647}::numeric
${q.category ? sql`and category_slug=${String(q.category)}` : sql``} ${q.stock ? sql`and stock>0` : sql``} ${q.featured ? sql`and is_featured` : sql``}`;
    return {
      items: await sql<
        Product[]
      >`select * from catalog ${filter} order by ${q.sort === "low" ? sql`effective` : q.sort === "high" ? sql`effective desc` : sql`created_at desc`},id limit 12 offset ${(page - 1) * 12}`,
      total: (await sql`select count(*)::int n from catalog ${filter}`)[0].n,
    };
  });
  const filters = (
    <form action="/products" className="stack">
      <label>
        Kata kunci
        <input type="search" name="q" defaultValue={name} />
      </label>
      <label>
        Kategori
        <select name="category" defaultValue={q.category}>
          <option value="">Semua Kategori</option>
          {categories.map((k) => (
            <option key={k.id} value={k.slug}>
              {k.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Harga terendah
        <input
          name="min"
          type="number"
          min="0"
          placeholder="Rp0"
          defaultValue={q.min}
        />
      </label>
      <label>
        Harga tertinggi
        <input
          name="max"
          type="number"
          min="0"
          placeholder="Tanpa batas"
          defaultValue={q.max}
        />
      </label>
      <label>
        Urutkan
        <select name="sort" defaultValue={q.sort}>
          <option value="new">Terbaru</option>
          <option value="low">Harga terendah</option>
          <option value="high">Harga tertinggi</option>
        </select>
      </label>
      <label className="check">
        <input type="checkbox" name="stock" defaultChecked={!!q.stock} />
        Stok tersedia
      </label>
      <label className="check">
        <input type="checkbox" name="featured" defaultChecked={!!q.featured} />
        Produk unggulan
      </label>
      <Button>Terapkan Filter</Button>
      <Link className="link text-center" href="/products">
        Hapus filter
      </Link>
    </form>
  );
  return (
    <>
      <Heading title="Katalog Produk" />
      <div className="grid gap-6 lg:grid-cols-[245px_1fr] items-start">
        <aside className="panel hidden lg:grid gap-4">
          <h3>Filter Produk</h3>
          {filters}
        </aside>
        <section className="min-w-0">
          <div className="row mb-5">
            <div>
              {total} produk {name && "untuk “" + name + "”"}{" "}
              {categories.find((k) => k.slug === q.category)?.name}
            </div>
            <div className="lg:hidden">
              <Drawer
                title="Filter Produk"
                trigger={
                  <>
                    <SlidersHorizontal size={17} />
                    Filter
                  </>
                }
              >
                {filters}
              </Drawer>
            </div>
          </div>
          <Grid items={items} />
          <Pager page={page} total={total} params={q} />
        </section>
      </div>
    </>
  );
}
