import { z } from "zod";
import sharp from "sharp";
import { db, internal, local, Notice } from "./db";
import { supabase } from "./auth";
import { fields, media, numeric, optional, single, tables } from "./modules";
const mediaUrl = z
  .string()
  .refine(
    (v) =>
      /^\/(images\/[\w-]+\.webp|logo\.svg|api\/media\/[\da-f-]{36})$/.test(v) ||
      (!!process.env.NEXT_PUBLIC_SUPABASE_URL &&
        v.startsWith(
          process.env.NEXT_PUBLIC_SUPABASE_URL +
            "/storage/v1/object/public/creavox/media/",
        )),
  );
async function upload(file: File) {
  if (
    !["image/jpeg", "image/webp", "image/png"].includes(file.type) ||
    file.size > 4 * 1024 * 1024
  )
    throw new Notice("Gunakan JPG, PNG, atau WebP hingga 4 MB.");
  const image = sharp(await file.arrayBuffer(), { limitInputPixels: 24000000 });
  if (!["png", "jpeg", "webp"].includes((await image.metadata()).format || ""))
    throw new Notice("Format gambar tidak cocok.");
  const bytes = await image
    .rotate()
    .resize({ width: 1800, withoutEnlargement: true })
    .webp({ quality: 88 })
    .toBuffer();
  const id = crypto.randomUUID();
  if (local) {
    await internal()`insert into auth.media values(${id},${bytes})`;
    return "/api/media/" + id;
  }
  const bucket = (await supabase()).storage.from("creavox");
  const { data, error } = await bucket.upload("media/" + id + ".webp", bytes, {
    contentType: "image/webp",
  });
  if (error)
    throw new Notice("Gagal mengunggah gambar. Periksa konfigurasi Storage.");
  return bucket.getPublicUrl(data.path).data.publicUrl;
}
export async function manage(userId: string, f: FormData, remove: boolean) {
  const key = String(f.get("module"));
  if (!Object.hasOwn(tables, key)) throw new Notice("Modul tidak tersedia.");
  const table = tables[key],
    id = f.get("id") ? z.uuid().parse(f.get("id")) : null;
  if (single.includes(key) && (!id || remove))
    throw new Notice("Pengaturan wajib tersedia.");
  if (remove && id) {
    await db(userId, async (sql) => {
      if (
        key === "products" &&
        (await sql`select 1 from order_items where product_id=${id} limit 1`)
          .length
      )
        await sql`update products set is_active=false where id=${id}`;
      else await sql`delete from ${sql(table)} where id=${id}`;
    });
    return { to: "/admin/" + key, message: "Data dihapus atau dinonaktifkan." };
  }
  const data: Record<string, string | boolean | number | null> = {};
  let images: string[] = [];
  for (const field of fields[key]) {
    const value = String(f.get(field) || "").trim();
    if (media.includes(field)) {
      const files = f
        .getAll(field)
        .filter((x): x is File => x instanceof File && x.size > 0);
      const old = f.getAll("keep").map((v) => mediaUrl.parse(v));
      const urls = await Promise.all(files.map(upload));
      if (field === "images") {
        images = z
          .array(mediaUrl)
          .min(1)
          .max(8)
          .parse([...new Set([...old, ...urls])]);
        const main = String(f.get("main"));
        if (images.includes(main))
          images = [main, ...images.filter((x) => x !== main)];
      } else data[field] = mediaUrl.parse(urls[0] || old[0]);
    } else if (field.startsWith("is_")) data[field] = f.has(field);
    else if (field === "products") continue;
    else if (!value && optional.includes(field))
      data[field] = field === "discount_price" ? null : "";
    else if (numeric.includes(field))
      data[field] = z
        .number()
        .int()
        .min(
          ["price", "discount_price", "weight", "percent"].includes(field)
            ? 1
            : 0,
        )
        .max(field === "percent" ? 95 : 1000000000)
        .parse(value ? Number(value) : NaN);
    else if (field.endsWith("_at"))
      data[field] = z.iso
        .datetime({ offset: true, local: true })
        .parse(value + ":00+07:00");
    else if (field === "email") data[field] = z.email().parse(value);
    else if (field === "slug")
      data[field] = z
        .string()
        .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
        .max(120)
        .parse(value);
    else if (field === "category_id") data[field] = z.uuid().parse(value);
    else if (field === "href")
      data[field] = z
        .string()
        .regex(/^\/(products|about|register)([/?][^\\\s]*)?$/)
        .parse(value);
    else if (["instagram", "tiktok"].includes(field))
      data[field] = z.url({ protocol: /^https$/ }).parse(value);
    else data[field] = z.string().min(1).max(4000).parse(value);
  }
  await db(userId, async (sql) => {
    const [saved] = id
      ? await sql`update ${sql(table)} set ${sql(data)} where id=${id} returning id`
      : await sql`insert into ${sql(table)} ${sql(data)} returning id`;
    if (!saved) throw new Notice("Data tidak ditemukan.");
    if (key === "products") {
      await sql`delete from product_images where product_id=${saved.id}`;
      await sql`insert into product_images ${sql(images.map((url, position) => ({ product_id: saved.id, url, position })))}`;
    }
    if (key === "promotions") {
      const ids = z.array(z.uuid()).min(1).parse(f.getAll("products"));
      await sql`delete from promotion_products where promotion_id=${saved.id}`;
      await sql`insert into promotion_products ${sql(ids.map((product_id) => ({ product_id, promotion_id: saved.id })))}`;
    }
  });
  return { to: "/admin/" + key };
}
