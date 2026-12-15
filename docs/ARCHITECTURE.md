# Arsitektur CREAVOX

CREAVOX adalah toko satu penjual. Next.js App Router menyajikan halaman di server. Hanya bagian interaktif seperti galeri, formulir, drawer, grafik dan Snap yang memerlukan JavaScript klien.

```mermaid
flowchart LR
  U[Browser] -->|HTTPS| N[Next.js di Vercel]
  N -->|getUser dan PKCE| A[Supabase Auth]
  N -->|SQL melalui pooler TLS| D[(Supabase PostgreSQL)]
  A -->|trigger profil| D
  N -->|sesi admin| S[Supabase Storage]
  N -->|transaksi dan status| M[Midtrans Sandbox]
  M -->|POST webhook| N
  V[Vercel Cron] -->|Bearer| N
```

## Batas akses

- `proxy.ts` memperbarui cookie Supabase. `lib/auth.ts` memeriksa pengguna di server dan membaca peran dari profil. Rute admin memanggil `requireUser(true)` sebelum mengambil data. Registrasi selalu membuat pelanggan.
- `lib/db.ts` memakai postgres.js dengan prepared statements dinonaktifkan agar kompatibel dengan pooler transaksi. Dalam transaksi aplikasi, server memilih peran terbatas `creavox_web` dan mengikat UUID terverifikasi ke sesi transaksi. RLS membaca UUID lewat `viewer()`. Hak akses berakhir bersama transaksi. Aplikasi tidak memerlukan service role key Supabase.
- Koneksi induk punya privilese tinggi. Penggunaannya dibatasi untuk memilih peran, rekonsiliasi, batas autentikasi dan layanan lokal. Jangan membawa modul tersebut ke Client Components. Jangan memberikan kredensial koneksi ini ke penyedia pihak ketiga atau pengunjung.
- Formulir mengirim FormData ke `POST /api/action`. Route Handler membandingkan Origin dengan URL aplikasi, lalu memeriksa sesi, peran, parameter Zod dan kepemilikan. Nama tabel berasal dari daftar tetap. Upload dibaca ulang dengan Sharp dan dikodekan sebagai WebP. Batasi semua berkas pada satu formulir hingga total 4 MB.
- Halaman toko dan dashboard bersifat dinamis. Cache React untuk pengaturan toko hanya berlaku per permintaan. Setelah mutasi, antarmuka memuat ulang data server. Laporan CSV menggunakan private, no-store.
- Mode lokal hanya untuk pengembangan. PostgreSQL memakai skema auth terisolasi, scrypt dengan salt acak, sesi acak yang disimpan dalam bentuk hash serta media bytea. Mode ini dinonaktifkan di Vercel. Penyimpanan lokal tidak tersinkronisasi ke Supabase.

## Alur transaksi

1. Keranjang tamu disimpan dalam cookie HttpOnly. Saat masuk, isi cookie digabung ke keranjang akun, dibatasi stok. Tombol Beli Sekarang menambahkan produk lalu membuka checkout seluruh keranjang.
2. Server menerima ID alamat, metode kirim, kunci permintaan dan total yang dilihat pembeli. Fungsi SQL checkout menghitung ulang setiap komponen. Perbedaan total menggagalkan transaksi. Snapshot, reservasi dan pembayaran dibuat bersamaan.
3. Mode sandbox memakai Snap melalui endpoint server. Browser menerima token Snap. Callback membuka pemeriksaan status server. Webhook menghitung SHA-512 dan mencocokkan identitas transaksi, nominal dan IDR dengan jawaban Status API. Mode DEMO hanya dapat melunasi pesanan yang dibuat dalam mode DEMO.
4. Pesanan terkunci selama perubahan pembayaran. Notifikasi yang sama tidak mengurangi stok kembali. Riwayat penggunaan stok ada pada stock_reservations. Status lunas setelah stok dilepas masuk antrean pemeriksaan manual melalui tanda review pada pembayaran. Cocokkan referensi pada dashboard Midtrans dan tangani pengembalian dana di gateway. Jangan kirim otomatis.
5. Batas membayar satu jam. Pembukaan riwayat atau detail memeriksa pesanan jatuh tempo milik pengguna. Cron memeriksa maksimal 20 pesanan tiap pemanggilan. Jadwal bawaan sekali sehari untuk kompatibilitas paket Hobby. Untuk toko ramai gunakan paket yang mendukung interval pendek dan pantau backlog. Gangguan gateway mempertahankan reservasi sampai ada kepastian. Snap yang belum memilih metode dapat mengembalikan 404. Pemeriksaan memberi jeda lima menit sesudah tenggat.
6. Admin mengonfirmasi ekspedisi yang dipilih, memasukkan resi lalu menyelesaikan pesanan. Laporan pendapatan menjumlahkan nominal yang dibayar termasuk ongkir. Jumlah produk terjual hanya memakai pembayaran berhasil. Periode memakai WIB, waktu pembayaran untuk transaksi berhasil dan waktu dibuat untuk yang lain. Mode DEMO ikut tercatat dan ditandai. Gunakan proyek terpisah untuk pengujian.

## Lokasi kode

| Direktori | Tanggung jawab |
|---|---|
| app/(store) | Halaman toko, autentikasi, akun dan transaksi |
| app/admin | Login dan modul admin |
| app/api | Mutasi, media lokal, laporan, webhook, cron |
| components/ui | Komponen bersama termasuk Button pola shadcn/ui berbasis Radix dan CVA |
| components/store, components/admin | Tampilan khusus setiap peran |
| lib | Koneksi, otorisasi, validasi, operasi toko dan pembayaran |
| scripts, tests, supabase | Utilitas lokal, pengujian, migrasi dan seed |
