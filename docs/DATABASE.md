# Database dan ERD

Gunakan proyek Supabase baru dengan PostgreSQL 15 atau lebih baru. Jalankan 001_store, 002_checkout, 003_storage, 004_integrity dari direktori migrations secara berurutan lalu seed.sql **satu kali**. Skrip lokal menjalankan varian yang memakai PostgreSQL 17 serta skema auth lokal dan melewati migrasi Storage. Jangan menyalin skema lokal auth ke Supabase.

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : mendaftar
    PROFILES ||--o{ ADDRESSES : memiliki
    PROFILES ||--o| CARTS : memiliki
    CARTS ||--o{ CART_ITEMS : berisi
    PRODUCTS ||--o{ CART_ITEMS : dipilih
    CATEGORIES ||--o{ PRODUCTS : mencakup
    PRODUCTS ||--o{ PRODUCT_IMAGES : galeri
    PRODUCTS ||--o{ PROMOTION_PRODUCTS : mengikuti
    PROMOTIONS ||--o{ PROMOTION_PRODUCTS : memilih
    PROFILES ||--o{ ORDERS : membeli
    ORDERS ||--|{ ORDER_ITEMS : memuat
    PRODUCTS ||--o{ ORDER_ITEMS : snapshot
    ORDERS ||--|| PAYMENTS : dibayar
    ORDERS ||--|| SHIPMENTS : dikirim
    ORDERS ||--|{ STOCK_RESERVATIONS : mengunci
    PRODUCTS ||--o{ STOCK_RESERVATIONS : dicadangkan
    SHIPPING_METHODS {
      uuid id PK
      text name
      int cost
    }
    BANNERS {
      uuid id PK
      text href
      int position
    }
    SITE_CONTENTS {
      uuid id PK
      text headline
      text hero_image
    }
    STORE_SETTINGS {
      uuid id PK
      text name
      text logo
    }
    AUTH_LIMITS {
      text subject PK
      int attempts
    }
```

## Aturan penting

- Primary key data bisnis berupa UUID. Waktu bertipe timestamptz. Nominal disimpan sebagai rupiah bulat. Total dan subtotal memakai bigint. Aplikasi membatasi total checkout hingga Rp9.999.999.999.
- Kolom role hanya boleh diubah oleh pengelola database. Auth.users membuat profiles melalui trigger. Daftar/masuk publik tidak menyediakan pemilihan peran. RLS dan pencabutan hak pada anon serta authenticated membatasi akses langsung Data API.
- View catalog memakai security_invoker. Harga efektif adalah nilai terendah dari harga normal, harga diskon produk dan harga hasil promo persentase terbesar yang aktif. Pecahan rupiah dibulatkan ke bawah. Promo menggunakan interval mulai inklusif dan akhir eksklusif.
- Stok yang tampil sudah dikurangi reservasi. checkout mengunci keranjang dan produk dalam urutan UUID. Pasangan user_id dan request_id unik. Salinan nama, harga, penerima, tarif dan kurir tetap tersedia ketika master data berganti. Menghapus kategori yang masih digunakan ditolak. Produk dengan transaksi dinonaktifkan.
- settle mengunci pesanan dan memindahkan status reserved ke consumed atau released. Hanya jumlah yang benar-benar dilepas yang dikembalikan. Admin tidak diberikan hak update pembayaran. Trigger memeriksa urutan pemenuhan pesanan.
- shipping_methods menjadi sumber pilihan dan tarif. shipments menyimpan salinan nama layanan, orders menyimpan tarif dan salinan alamat. Tabel banner, konten serta pengaturan berdiri sendiri. Seed membuat satu baris pengaturan dan satu konten, tujuh kategori, 28 produk, satu banner, satu promo, empat metode kirim dan nol pesanan.
- Indeks meliputi kategori, waktu produk, pengguna, status dan tenggat pesanan. Kolom gambar position bernilai nol menjadi gambar utama.
- Bucket publik creavox hanya memuat gambar katalog, logo dan banner. Hak insert untuk sesi admin diperiksa menggunakan auth.uid(). Jangan simpan dokumen pribadi dalam bucket ini.

## Verifikasi setelah migrasi

```sql
select count(*) from public.catalog;
select count(*) from public.categories;
select count(*) from public.orders;
select id, public from storage.buckets where id = 'creavox';
select order_number, expires_at from public.orders
where status = 'pending_payment' and expires_at <= now();
```

Pada proyek baru hasil tiga kueri pertama adalah 28, 7 dan 0. Jalankan kueri hanya dari SQL Editor sebagai pengelola. Migrasi baru untuk proyek yang sudah berisi data harus ditulis terpisah dan diuji pada salinan sebelum diterapkan.
