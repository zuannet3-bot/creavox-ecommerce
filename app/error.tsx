"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="empty">
      <h2>Halaman belum dapat dimuat</h2>
      <p>Periksa koneksi atau konfigurasi layanan toko.</p>
      <button className="link" onClick={reset}>
        Coba lagi
      </button>
    </div>
  );
}
