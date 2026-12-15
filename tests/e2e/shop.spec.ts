import { cleanup } from "../cleanup";
import { test, expect, Page } from "@playwright/test";
import postgres from "postgres";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
if (
  process.env.LOCAL_DEMO !== "true" ||
  new URL(process.env.DATABASE_URL!).hostname !== "127.0.0.1"
)
  throw Error("Lokal saja");
const sql = postgres(process.env.DATABASE_URL!);
const key = randomBytes(6).toString("hex"),
  pass = randomBytes(18).toString("hex"),
  email = key + "@example.test",
  admin = "admin" + email;
async function account(p: Page, mail: string, route: string) {
  await p.goto("/" + route);
  if (route === "register")
    await p.getByLabel("Nama lengkap").fill("Kreator Uji");
  await p.getByLabel("Email", { exact: true }).fill(mail);
  await p.locator("[name=password]").fill(pass);
  await p.locator("main form button").last().click();
  await expect(p).toHaveURL(
    route === "admin/login" ? /admin\/dashboard/ : /3000\/$/,
  );
}
async function logout(p: Page) {
  await p.goto("/profile");
  await p.getByRole("button", { name: "Keluar" }).click();
  await expect(p).toHaveURL(/3000\/$/);
}
const media: string[] = [];
test.afterAll(async () => {
  try {
    const ids =
      await sql`select id from profiles where email in (${email},${admin})`;
    await cleanup(
      sql,
      ids.map((r) => r.id),
      media,
    );
  } finally {
    await sql.end();
  }
});
test("toko, checkout, pembayaran DEMO, admin dan CMS", async ({ page: p }) => {
  const errors: string[] = [];
  expect(
    (
      await p.request.post("/api/webhook", {
        data: { transaction_status: "pending" },
      })
    ).status(),
  ).toBe(403);
  expect((await p.request.get("/api/cron")).status()).toBe(401);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", async (r) => {
    if (r.url().endsWith("/action") && r.status() >= 400)
      console.log(r.status(), await r.text().catch(() => ""));
  });
  await p.goto("/");
  if (process.env.CAPTURE === "true") {
    for (const width of [1440, 390]) {
      await p.setViewportSize({ width, height: width === 390 ? 844 : 1120 });
      await p.waitForLoadState("networkidle");
      await p.screenshot({ path: "docs/home-" + width + ".png" });
    }
    await p.setViewportSize({ width: 1280, height: 900 });
  }
  await p.getByLabel("Pencarian").fill("Sony ZV");
  await p.getByLabel("Pencarian").press("Enter");
  await expect(p.locator(".product")).toHaveCount(1);
  await p.goto("/products?category=lensa");
  await expect(p.locator(".product")).toHaveCount(4);
  await p.goto("/products/sony-zv-e10-kit-16-50mm");
  await p.getByText("Tambah ke Keranjang").click();
  await expect(p).toHaveURL(/cart$/);
  await account(p, email, "register");
  await p.goto("/admin/dashboard");
  await expect(p).toHaveURL(/admin\/login/);
  expect((await p.request.get("/api/reports")).status()).toBe(403);
  await logout(p);
  await account(p, email, "login");
  await p.goto("/cart");
  await p.getByRole("button", { name: "Tambah", exact: true }).click();
  await expect(p.getByText(/× 2/)).toBeVisible();
  await p.getByText("Lanjut Checkout").click();
  await p.getByText("Tambahkan alamat terlebih dahulu").click();
  await p.getByLabel("Nomor telepon").fill("081234567890");
  await p
    .getByLabel("Alamat lengkap")
    .fill("Jalan Contoh No. 12, Jakarta 10110");
  await p.getByRole("button", { name: "Simpan" }).click();
  await p.getByRole("button", { name: "Buat Pesanan" }).click();
  await p.getByText("Bayar DEMO (simulasi)").click();
  await expect(p.getByText("Dibayar", { exact: true })).toBeVisible();
  const id = p.url().split("/").pop()!;
  await p.goto("/orders");
  await expect(p.getByText("Lihat detail")).toBeVisible();
  await logout(p);
  await account(p, admin, "register");
  await p.goto("/orders/" + id);
  await expect(p.getByText("Halaman tidak ditemukan")).toBeVisible();
  await sql`update profiles set role='admin' where email=${admin}`;
  await logout(p);
  await account(p, admin, "admin/login");
  await p.goto("/admin/orders?id=" + id);
  await p.getByText("Konfirmasi ekspedisi dan proses").click();
  await p.getByLabel("Nomor resi atau kode pengambilan").fill("CV1234");
  await p.getByText("Kirim Pesanan").click();
  await p.getByText("Selesaikan Pesanan").click();
  await expect(p.getByText("Selesai", { exact: true })).toBeVisible();
  for (const path of [
    "payments",
    "shipping",
    "customers",
    "settings",
    "methods",
    "promotions",
    "categories",
    "contents",
  ]) {
    await p.goto("/admin/" + path);
    await expect(p.locator("h1")).toBeVisible();
  }
  await p.goto("/admin/reports");
  await expect(p.getByText("Pendapatan", { exact: true })).toBeVisible();
  const csv = await p.request.get("/api/reports");
  expect(await csv.text()).toContain("DEMO".toLowerCase());
  for (const width of [320, 375, 390, 768, 1024, 1280, 1440]) {
    await p.setViewportSize({ width, height: 950 });
    for (const url of [
      "/",
      "/products",
      "/admin/dashboard",
      "/admin/products",
      "/admin/products?edit=new",
    ]) {
      await p.goto(url);
      await expect(p.locator("h1").first()).toBeVisible();
      if (
        process.env.CAPTURE === "true" &&
        url === "/admin/dashboard" &&
        width === 1440
      ) {
        await expect(
          p.locator(".recharts-bar-rectangle path").first(),
        ).toBeVisible();
        await p.screenshot({ path: "docs/admin.png", fullPage: true });
      }
      expect(
        await p.evaluate(() => document.documentElement.scrollWidth),
        url + " " + width,
      ).toBeLessThanOrEqual(width);
    }
  }
  await p.setViewportSize({ width: 1280, height: 900 });
  const post = async (action: string, fields: Record<string, string>) => {
    const r = await p.request.post("/api/action", {
      headers: { Origin: "http://localhost:3000" },
      multipart: { action, ...fields },
    });
    expect(r.ok(), await r.text()).toBeTruthy();
  };
  const file = {
    name: "uji.webp",
    mimeType: "image/webp",
    buffer: readFileSync("public/images/1.webp"),
  };
  const create = async (
    module: string,
    fields: Record<string, string>,
    img: string,
  ) => {
    const r = await p.request.post("/api/action", {
      headers: { Origin: "http://localhost:3000" },
      multipart: {
        action: "manage",
        module,
        is_active: "on",
        ...fields,
        [img]: file,
      },
    });
    expect(r.ok(), await r.text()).toBeTruthy();
  };
  const cat = {
    name: "Tes " + key,
    slug: key,
    description: "Lokasi",
    position: "9",
  };
  await create("categories", cat, "image");
  const [c] = await sql`select * from categories where slug=${key}`;
  media.push(c.image.split("/").pop());
  await post("manage", {
    module: "categories",
    ...cat,
    name: "Uji " + key,
    id: c.id,
    keep: c.image,
    is_active: "on",
  });
  const product = {
    ...cat,
    sku: key,
    stock: "4",
    price: "140000",
    weight: "200",
    specifications: "Kecil",
    category_id: c.id,
  };
  await create("products", product, "images");
  const [item] = await sql`select * from catalog where sku=${key}`;
  media.push(item.images[0].split("/").pop());
  expect((await p.request.get(item.images[0])).ok()).toBeTruthy();
  await post("manage", {
    module: "products",
    ...product,
    id: item.id,
    keep: item.images[0],
    price: "120000",
    is_active: "on",
  });
  await post("manage", {
    module: "promotions",
    name: key,
    starts_at: "2025-01-02T00:00",
    ends_at: "2030-01-02T00:00",
    percent: "25",
    products: item.id,
    is_active: "on",
  });
  await p.goto("/products/" + key);
  await expect(p.getByText("Rp90.000", { exact: true })).toBeVisible();
  const [promo] = await sql`select id from promotions where name=${key}`;
  await post("remove", { module: "promotions", id: promo.id });
  await post("remove", { module: "products", id: item.id });
  await post("remove", { module: "categories", id: c.id });
  for (const [module, field] of [
    ["contents", "headline"],
    ["banners", "title"],
  ]) {
    await p.goto("/admin/" + module);
    if (module === "banners")
      await p.getByText("Edit", { exact: true }).first().click();
    const input = p.locator("input[name=" + field + "]");
    const old = await input.inputValue();
    await input.fill("Pilihan " + key);
    await p.getByRole("button", { name: "Simpan", exact: true }).click();
    await expect(p.getByText("Berhasil disimpan").first()).toBeVisible();
    await p.goto("/");
    await expect(p.getByText("Pilihan " + key)).toBeVisible();
    await p.goto("/admin/" + module);
    if (module === "banners")
      await p.getByText("Edit", { exact: true }).first().click();
    await input.fill(old);
    await p.getByRole("button", { name: "Simpan", exact: true }).click();
    await expect(p.getByText("Berhasil disimpan").first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});
