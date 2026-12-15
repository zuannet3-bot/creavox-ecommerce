import Link from "next/link";
export default function Missing() {
  return (
    <div className="empty">
      <h2>Halaman tidak ditemukan</h2>
      <Link className="link" href="/products">
        Buka katalog
      </Link>
    </div>
  );
}
