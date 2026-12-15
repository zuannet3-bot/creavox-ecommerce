import { db } from "@/lib/db";
import {
  fields,
  labels,
  media,
  menu,
  numeric,
  optional,
  single,
  tables,
} from "@/lib/modules";
import { Form } from "@/components/ui/forms";
import { Button } from "@/components/ui/button";
import { Pager } from "@/components/ui/shared";
import { money } from "@/lib/format";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { z } from "zod";
export async function Editor({
  module: m,
  q,
  uid,
}: {
  module: string;
  q: Record<string, string>;
  uid: string;
}) {
  const table = tables[m],
    base = "/admin/" + m,
    one = single.includes(m),
    editing = q.edit || one,
    page = Math.max(1, parseInt(q.page) || 1);
  const { rows, categories, products, total } = await db(uid, async (sql) => {
    const source = sql(m === "products" ? "catalog" : table);
    const rows =
      editing && !one
        ? q.edit === "new"
          ? []
          : z.uuid().safeParse(q.edit).success
            ? await sql`select * from ${source} where id=${q.edit}`
            : []
        : await sql`select * from ${source} order by ${sql(one ? "id" : m === "banners" ? "title" : "name")} limit 12 offset ${12 * (page - 1)}`;
    return {
      rows,
      total: (await sql`select count(*)::int n from ${source}`)[0].n,
      categories:
        editing && m === "products"
          ? await sql`select id,name from categories order by name`
          : [],
      products:
        editing && m === "promotions"
          ? await sql`select id,name,exists(select from promotion_products where product_id=products.id and promotion_id=${rows[0]?.id || null}) selected from products order by name`
          : [],
    };
  });
  const row = rows[0];
  if (editing) {
    if (!row && q.edit !== "new") notFound();
    return (
      <section className="panel stack">
        <div className="row">
          <h2>
            {!one && (row ? "Edit " : "Tambah ")}
            {menu[m]}
          </h2>
          {!one && (
            <Link className="link" href={base}>
              Kembali
            </Link>
          )}
        </div>
        <Form key={row?.id || m} action="manage" id={row?.id}>
          <input type="hidden" name="module" value={m} />
          <div className="fields">
            {fields[m].map((k) => {
              const title = labels[k],
                value = row?.[k] ?? "";
              if (k.startsWith("is_"))
                return (
                  <label key={k} className="check">
                    <input
                      name={k}
                      type="checkbox"
                      defaultChecked={row ? !!value : k === "is_active"}
                    />
                    {title}
                  </label>
                );
              if (k === "products")
                return (
                  <fieldset key={k} className="max-h-72 overflow-auto">
                    <legend>{title}</legend>
                    {products.map((p) => (
                      <label className="check" key={p.id}>
                        <input
                          type="checkbox"
                          name={k}
                          value={p.id}
                          defaultChecked={p.selected}
                        />
                        {p.name}
                      </label>
                    ))}
                  </fieldset>
                );
              if (media.includes(k))
                return (
                  <div key={k}>
                    <label>
                      {title}
                      <input
                        name={k}
                        required={!value}
                        type="file"
                        accept="image/jpeg,image/webp,image/png"
                        multiple={k === "images"}
                      />
                    </label>
                    <small>JPG, PNG, WebP · Total maks. 4 MB</small>
                    {value &&
                      (Array.isArray(value) ? value : [value]).map(
                        (src: string, i: number) => (
                          <div
                            className="flex gap-3 flex-wrap items-center"
                            key={src}
                          >
                            <Image
                              src={src}
                              width={70}
                              height={70}
                              alt={title}
                            />
                            {k === "images" ? (
                              <>
                                <label className="check">
                                  <input
                                    type="checkbox"
                                    name="keep"
                                    defaultChecked
                                    value={src}
                                  />
                                  Simpan
                                </label>
                                <label className="check">
                                  <input
                                    type="radio"
                                    name="main"
                                    value={src}
                                    defaultChecked={!i}
                                  />
                                  Utama
                                </label>
                              </>
                            ) : (
                              <input type="hidden" name="keep" value={src} />
                            )}
                          </div>
                        ),
                      )}
                  </div>
                );
              const date = k.endsWith("_at");
              return (
                <label key={k}>
                  {title}
                  {k === "category_id" ? (
                    <select name={k} required defaultValue={value}>
                      <option value="">Pilih kategori</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  ) : [
                      "description",
                      "specifications",
                      "about",
                      "subtitle",
                      "footer",
                    ].includes(k) ? (
                    <textarea name={k} required defaultValue={value} />
                  ) : (
                    <input
                      name={k}
                      required={!optional.includes(k)}
                      type={
                        date
                          ? "datetime-local"
                          : numeric.includes(k)
                            ? "number"
                            : k === "email"
                              ? "email"
                              : "text"
                      }
                      min={numeric.includes(k) ? 0 : undefined}
                      placeholder={
                        k === "href"
                          ? "/products"
                          : k === "slug"
                            ? "contoh-produk"
                            : ""
                      }
                      defaultValue={
                        date && value
                          ? new Date(+value + 25200000)
                              .toISOString()
                              .slice(0, 16)
                          : value
                      }
                    />
                  )}
                </label>
              );
            })}
          </div>
        </Form>
      </section>
    );
  }
  return (
    <section className="stack">
      <div className="row">
        <span>{total} entri</span>
        <Button asChild>
          <Link href={base + "?edit=new"}>Tambah {menu[m]}</Link>
        </Button>
      </div>
      {!rows.length && <div className="empty">Belum ada data.</div>}
      {rows.map((r) => (
        <article className="panel row" key={r.id}>
          <div className="flex gap-4 items-center">
            {(r.image || r.images) && (
              <Image
                width={60}
                height={60}
                src={r.image || r.images[0]}
                alt=""
              />
            )}
            <div>
              <h3>{r.title || r.name}</h3>
              <span className="muted">
                {r.is_active ? "Aktif" : "Nonaktif"}{" "}
                {m === "products" &&
                  "· " +
                    r.sku +
                    " · " +
                    money(r.effective) +
                    " · Stok " +
                    r.stock}
                {m === "methods" && " · " + money(r.cost)}
                {m === "promotions" && " · " + r.percent + "%"}
              </span>
            </div>
          </div>
          <div className="flex items-center">
            <Button variant="ghost" asChild>
              <Link href={base + "?edit=" + r.id}>Edit</Link>
            </Button>
            <Form
              action="remove"
              label="Hapus"
              variant="danger"
              id={r.id}
              confirm="Hapus entri ini? Produk dengan riwayat pesanan akan dinonaktifkan."
            >
              <input type="hidden" name="module" value={m} />
            </Form>
          </div>
          {m === "banners" && (
            <details className="w-full">
              <summary>Pratinjau banner</summary>
              <div className="promo">
                <div>
                  <h2>{r.title}</h2>
                  <p>{r.subtitle}</p>
                  <Button asChild>
                    <Link href={r.href}>{r.button}</Link>
                  </Button>
                </div>
                <Image width={190} height={190} src={r.image} alt={r.title} />
              </div>
            </details>
          )}
        </article>
      ))}
      <Pager total={total} page={page} params={q} />
    </section>
  );
}
