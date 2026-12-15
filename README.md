# CREAVOX

**Gear Up. Create More.** Toko peralatan fotografi, video dan audio untuk kreator. Proyek akademik satu penjual dengan antarmuka berbahasa Indonesia, harga dalam rupiah dan waktu bisnis WIB. Katalog, ilustrasi produk, kontak, harga dan tarif pengiriman adalah contoh. Jangan gunakan uang sungguhan.

![Beranda CREAVOX pada desktop](docs/home-1440.png)

[Beranda ponsel](docs/home-390.png) · [Dashboard dengan satu pesanan DEMO](docs/admin.png)

## Fitur

- Tujuh kategori dan 28 produk, pencarian, filter, pengurutan, pagination, galeri, keranjang tamu dan pelanggan, profil serta alamat.
- Checkout PostgreSQL atomik, reservasi stok, histori transaksi, pembatalan, pengiriman simulasi JNE, J&T, SiCepat dan pickup.
- Pembayaran Midtrans Snap Sandbox dengan verifikasi server dan webhook. Mode DEMO dikendalikan server.
- Dashboard admin, pengelolaan katalog, stok, pelanggan, pesanan, pembayaran, resi, promosi, banner, konten toko dan laporan CSV.
- Halaman publik bersifat dinamis. Perubahan CMS tersimpan di database dan terlihat saat halaman dimuat ulang.

## Menjalankan secara lokal

Gunakan Node.js 24 LTS, npm dan Git. Mode ini telah diuji di Linux x64 sebagai pengguna biasa. Gunakan folder baru tanpa .env.local.

```sh
git clone https://github.com/zuannet3-bot/creavox-ecommerce.git
cd creavox-ecommerce
npm ci
npm run local
```

Buka [localhost:3000](http://localhost:3000). Perintah local membuat .env.local dengan rahasia acak dan memulai PostgreSQL 17 lokal pada 127.0.0.1 port 55439. Data persisten ada di .local/pg. Kedua lokasi diabaikan Git. Pertahankan .env.local untuk membuka database yang sama. Gunakan Ctrl+C untuk berhenti. Untuk build produksi lokal jalankan `npm run build` lalu `npm run local -- --start`.

**Admin lokal** — daftarkan akun sendiri di /register. Dengan server masih berjalan, buka terminal kedua dan ganti alamat contoh berikut dengan email yang sudah terdaftar.

```sh
npm run admin -- nama@example.com
```

Keluar lalu buka [/admin/login](http://localhost:3000/admin/login). Tidak ada password admin bawaan. Promosi akun online hanya melalui SQL Editor oleh pemilik proyek sesudah verifikasi email.

## Arsitektur dan teknologi

Next.js App Router, React, TypeScript strict, Tailwind CSS, Button berbasis pola shadcn/ui, Lucide, React Hook Form, Zod, Recharts dan Sonner. Server Components membaca data melalui postgres.js. Route Handlers melakukan mutasi dan memvalidasi akses. Supabase menyediakan PostgreSQL, Auth dan Storage online. Pengujian lokal memakai PostgreSQL asli dengan adaptor sesi serta gambar lokal khusus pengembangan.

| Lokasi | Isi |
|---|---|
| app | Halaman pelanggan, admin, callback dan API |
| components | Komponen antarmuka bersama, toko dan admin |
| lib | Akses database, aturan bisnis, pembayaran dan laporan |
| public | Logo SVG dan ilustrasi produk lokal yang dibuat untuk proyek ini |
| supabase | Empat migrasi SQL dan seed |
| scripts, tests | Bootstrap PostgreSQL lokal, provisioning dan pengujian |
| docs | ERD, panduan, bukti tampilan dan hasil QA |

## Konfigurasi online

1. Buat proyek Supabase, jalankan empat migrasi berurutan lalu seed. Migrasi ketiga membuat bucket creavox dan kebijakan upload. Salin [.env.example](.env.example) ke .env.local pada checkout terpisah untuk menguji layanan online dengan `npm run dev`.
2. Isi URL, publishable key dan DATABASE_URL dari pooler Supabase. Konfigurasikan email, redirect /auth/callback dan akun admin terverifikasi. Gunakan LOCAL_DEMO=false.
3. Pilih PAYMENT_MODE=sandbox, isi Client Key dan Server Key Sandbox Midtrans serta atur Payment Notification URL ke /api/webhook pada domain HTTPS resmi.
4. Import main dari GitHub di Vercel. Masukkan konfigurasi termasuk NEXT_PUBLIC_APP_URL dan CRON_SECRET. Deploy, periksa URL yang diberikan Vercel lalu verifikasi perubahan berikutnya di main.

**Status** — build produksi dan pengujian lokal berhasil. Supabase online, Midtrans Sandbox, publikasi Vercel dan auto-deploy belum terverifikasi. Belum ada URL publik terkonfirmasi.

## Dokumentasi

- [Arsitektur dan alur transaksi](docs/ARCHITECTURE.md)
- [Skema database dan ERD](docs/DATABASE.md)
- [Deployment, konfigurasi dan pembuatan admin](docs/DEPLOYMENT.md)
- [Panduan pelanggan dan administrator](docs/USER_GUIDE.md)
- [Pengujian dan batas verifikasi](docs/TESTING.md)
