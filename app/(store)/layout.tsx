import { cartItems } from "@/lib/cart";
import { db, shop } from "@/lib/db";
import { user } from "@/lib/auth";
import { Brand } from "@/components/ui/shared";
import { Button } from "@/components/ui/button";
import { CategoryMenu, Bottom, SearchBox } from "@/components/store/nav";
import { ShoppingCart, Truck, UserRound } from "lucide-react";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function Store({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ settings: s, content: c, categories }, u] = await Promise.all([
    shop(),
    user(),
  ]);
  const count = u
    ? await db(
        u.id,
        async (sql) =>
          (
            await sql`select coalesce(sum(quantity),0)::int n from cart_items join carts on carts.id=cart_id join catalog p on p.id=product_id where user_id=viewer() and p.is_active and category_active`
          )[0].n,
      )
    : (await cartItems()).reduce((n, p) => n + p.quantity, 0);
  return (
    <div className="store">
      {c.announcement && (
        <div className="announcement">
          <Truck size={17} />
          {c.announcement}
        </div>
      )}
      <header>
        <div className="wrap top">
          <Brand name={s.name} logo={s.logo} />
          <CategoryMenu
            categories={categories.map((k) => ({ name: k.name, slug: k.slug }))}
          />
          <SearchBox />
          <div className="flex items-center gap-2 sm:gap-3 ml-auto">
            <Link
              className="carticon"
              href="/cart"
              aria-label={"Keranjang, " + count + " barang"}
            >
              <ShoppingCart size={23} />
              {count > 0 && <i className="count">{count}</i>}
            </Link>
            <span className="h-7 border-l mx-1 sm:mx-3" />
            {u ? (
              <Button variant="ghost" asChild className="px-2">
                <Link href="/profile">
                  <UserRound size={20} />
                  Akun
                </Link>
              </Button>
            ) : (
              <>
                <Button className="hidden sm:flex" variant="outline" asChild>
                  <Link href="/login">Masuk</Link>
                </Button>
                <Button asChild>
                  <Link href="/register">Daftar</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="wrap">{children}</main>
      <footer>
        <div className="wrap">
          <section>
            <Brand name={s.name} logo={s.logo} />
            <p>{c.description}</p>
          </section>
          <section>
            <strong>Jelajahi</strong>
            <Link href="/products">Semua Produk</Link>
            <Link href="/about">Tentang Kami</Link>
            <Link href="/orders">Pesanan Saya</Link>
          </section>
          <section>
            <strong>Hubungi Kami</strong>
            <a href={"mailto:" + s.email}>{s.email}</a>
            <a href={"tel:" + s.phone}>{s.phone}</a>
            {s.whatsapp && (
              <a href={"https://wa.me/" + s.whatsapp.replace(/\D/g, "")}>
                WhatsApp
              </a>
            )}
            {s.address}
          </section>
          <section>
            <strong>{s.tagline}</strong>
            {s.instagram && <a href={s.instagram}>Instagram</a>}
            {s.tiktok && <a href={s.tiktok}>TikTok</a>}
            <Link href="/admin/login">Login Administrator</Link>
          </section>
          <small>
            © {new Date().getFullYear()} {s.name} · {c.footer}
          </small>
        </div>
      </footer>
      <Bottom count={count} />
    </div>
  );
}
