# Laporan pengujian CREAVOX

Pengujian lokal 15 Desember 2026, Linux x64, Node.js 24.22.3, PostgreSQL 17, Next.js 16.5.1, Chromium headless. Pembayaran memakai mode DEMO. Auth dan penyimpanan berkas menggunakan layanan lokal khusus pengembangan.

## PASSED

| Pemeriksaan | Hasil terakhir |
|---|---|
| npm run lint | ESLint selesai tanpa error atau warning |
| npm run typecheck | TypeScript strict lulus |
| npm test | Dua uji Vitest lulus. SHA-512, tanda tangan berubah, ID pesanan, IDR, nominal dan capture yang belum diterima |
| npm run integration | Migrasi SQL 001, 002, 004 dan seed pada database sementara. 28 produk, harga normal, diskon tanpa penumpukan, total berubah ditolak, dua checkout bersamaan untuk satu unit menghasilkan satu pesanan, duplikasi request, RLS antar-pembeli, pembatalan, kedaluwarsa, pelunasan ganda, review pembayaran terlambat, snapshot |
| npm run build | Build produksi berhasil. 11 halaman statis dihasilkan, rute data dinamis terdaftar |
| npm run e2e | Satu skenario Playwright terintegrasi lulus pada build produksi. Durasi eksekusi terakhir 56,2 detik termasuk inisialisasi |
| Pemeriksaan Git | File konfigurasi lokal diabaikan. Pemeriksaan nilai rahasia lokal di diff dan riwayat commit tidak menemukan kecocokan |

Skenario Playwright meliputi pencarian, kategori, tambah ke keranjang tamu, registrasi, gabung keranjang, keluar, masuk, ubah jumlah, tambah alamat, checkout, konfirmasi DEMO, riwayat, pembatasan halaman admin dan CSV, isolasi detail pesanan, login admin, proses, resi, penyelesaian, laporan dan unduhan CSV. Webhook tanpa tanda tangan dan cron tanpa otorisasi ditolak. CRUD kategori dan produk, unggah WebP serta promo diuji melalui Route Handler menggunakan sesi administrator. Perubahan headline dan banner diuji melalui formulir sampai terlihat di beranda.

Uji responsif mengukur lebar dokumen terhadap viewport dan memastikan judul terlihat pada beranda, katalog, dashboard, daftar produk admin dan formulir produk admin. Masing-masing diuji pada 320, 375, 390, 768, 1024, 1280 dan 1440 piksel. Total 35 kombinasi. Tangkapan layar merupakan hasil render Chromium. Angka transaksi pada tangkapan layar berasal dari satu pesanan uji DEMO yang dibersihkan setelah pengujian.

## FAILED

Tidak ada pemeriksaan akhir di atas yang gagal. Saat pengembangan, promo kosong pernah menyebabkan harga Rp1. Perbaikan ada pada view catalog dan diuji ulang pada database baru. Impor font dan pembacaan ref formulir yang gagal pada pemeriksaan awal juga sudah diperbaiki.

## NOT TESTED / BLOCKED

- Supabase terkelola, migrasi 003 di Storage, email konfirmasi dan pemulihan, refresh sesi Supabase, koneksi pooler online dan izin unggah jarak jauh.
- Transaksi nyata di lingkungan Midtrans Sandbox, callback Snap, pengiriman webhook resmi berulang dan rekonsiliasi via jaringan. Yang diuji lokal adalah verifikasi data, penolakan webhook tanpa tanda tangan dan pemrosesan berulang pada fungsi penyelesaian SQL.
- Cron terjadwal Vercel, HTTPS publik dan deployment otomatis dari GitHub.
- Perangkat fisik, Safari, Firefox, audit aksesibilitas menyeluruh, uji beban skala tinggi, serta semua kombinasi formulir dan viewport lainnya. Pengeditan pengaturan toko, layanan kirim, profil, galeri multi-gambar dan seluruh variasi filter belum diuji end-to-end.

## Menjalankan ulang

Gunakan database pengembangan terpisah dengan seed awal. Uji mengubah konten contoh sementara, membuat pesanan dan menghapus akun uji. Jangan jalankan di produksi. Pastikan port 3000 dan 55439 tersedia.

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run local -- --start
```

Pada terminal kedua di direktori proyek yang sama jalankan perintah berikut. Jika Chromium sistem tidak tersedia jalankan `npx playwright install chromium` terlebih dahulu.

```sh
npm run integration
npm run e2e
```

Gunakan `CAPTURE=true npm run e2e` pada shell POSIX untuk mengambil ulang gambar README. Verifikasi online mengikuti [panduan deployment](DEPLOYMENT.md).
