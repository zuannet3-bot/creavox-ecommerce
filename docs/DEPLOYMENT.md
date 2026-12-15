# Publikasi GitHub, Supabase, Midtrans dan Vercel

## 1. Siapkan Supabase

1. Buat proyek baru di [Supabase](https://supabase.com/dashboard) dan simpan kata sandi database di pengelola rahasia. Pilih wilayah dekat deployment aplikasi.
2. Buka SQL Editor sebagai postgres. Jalankan satu per satu [001_store.sql](../supabase/migrations/001_store.sql), [002_checkout.sql](../supabase/migrations/002_checkout.sql), [003_storage.sql](../supabase/migrations/003_storage.sql) dan [004_integrity.sql](../supabase/migrations/004_integrity.sql). Jika terjadi error hentikan dan periksa log migrasi sebelum lanjut. Jangan jalankan ulang seluruh skema di database yang sudah berisi data.
3. Jalankan [seed.sql](../supabase/seed.sql) sekali. Verifikasi dengan [kueri pemeriksaan](DATABASE.md). Migrasi 003 membuat bucket publik creavox dengan kebijakan insert admin untuk berkas WebP di media/. Tinjau Storage → Policies dan pastikan tidak ada kebijakan tulis global lain.
4. Aktifkan login email dan konfirmasi email. Atur SMTP untuk pemulihan kata sandi jika diperlukan. Di Connect pilih Transaction pooler IPv4, port 6543. Salin URI untuk pengguna postgres proyek, isi kata sandi yang sudah di-URL-encode. Server menggunakan TLS, prepared statements nonaktif, dan peran terbatas per transaksi.
5. Untuk menguji Supabase dari komputer lokal gunakan checkout terpisah. Salin .env.example menjadi .env.local dan isi variabel berikut. Gunakan npm run dev. Jangan gunakan npm run local dengan konfigurasi online.

## 2. Konfigurasi

| Nama | Isi |
|---|---|
| NEXT_PUBLIC_APP_URL | Origin resmi tanpa garis miring akhir, misalnya http://localhost:3000 saat pengembangan |
| NEXT_PUBLIC_SUPABASE_URL | Project URL tanpa garis miring akhir |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Publishable key atau anon key dari API Keys |
| DATABASE_URL | URI privat Transaction pooler dari Connect |
| LOCAL_DEMO | false di Vercel |
| PAYMENT_MODE | sandbox untuk Midtrans, demo hanya untuk simulasi akademik yang disengaja |
| NEXT_PUBLIC_MIDTRANS_CLIENT_KEY | Client Key dari lingkungan Sandbox |
| MIDTRANS_SERVER_KEY | Server Key Sandbox, rahasia |
| CRON_SECRET | Nilai acak kuat, misalnya hasil lokal openssl rand -hex 32 |

Simpan variabel privat sebagai Sensitive di pengaturan Vercel. Jangan kirim nilainya melalui chat, commit atau tangkapan layar. Tidak perlu service role key. Gateway produksi tidak didukung. Jangan campur pesanan demo dengan transaksi sandbox di proyek yang sama. Untuk mode demo, kedua kunci Midtrans boleh kosong. Setelah perubahan variabel lakukan redeploy.

## 3. GitHub dan Vercel

Repositori yang digunakan adalah [zuannet3-bot/creavox-ecommerce](https://github.com/zuannet3-bot/creavox-ecommerce). Dari checkout yang sudah memiliki origin, verifikasi dengan perintah berikut.

```sh
git remote -v
git status
git branch --show-current
git push -u origin main
```

Jika akses ditolak, pemilik organisasi perlu memberi akses tulis. Jika main dilindungi, dorong cabang fitur dan buka pull request ke main. Jangan gunakan force push.

1. Di [Vercel](https://vercel.com/new) pilih Add New Project, sambungkan GitHub dan izinkan akses ke repositori tersebut. Import repositori, pilih Next.js, root direktori proyek, Node.js 24.x dan npm. Gunakan build command `npm run build`.
2. Atur Git → Production Branch ke main. Masukkan variabel di atas untuk Production. Untuk Preview gunakan proyek pengujian dan origin yang sesuai. Jangan mengarahkan pengujian ke database produksi.
3. Pilih Deploy. Catat domain resmi di Settings → Domains. Nama creavox.vercel.app hanyalah target. Perbarui NEXT_PUBLIC_APP_URL dengan origin HTTPS yang benar dan deploy ulang. Semua operasi formulir memeriksa Origin sehingga alias lain perlu diarahkan ke domain utama.
4. Di Supabase Authentication → URL Configuration tetapkan Site URL ke origin resmi dan izinkan URL callback `/auth/callback` serta `/auth/callback?recovery=1` pada origin tersebut. Tambahkan URL localhost yang sama hanya untuk pengembangan. Pastikan email menggunakan alur konfirmasi Supabase. Buka tautan di browser yang memulai permintaan.
5. Di dashboard [Midtrans Sandbox](https://dashboard.sandbox.midtrans.com/) atur Payment Notification URL ke origin resmi diikuti `/api/webhook`. Pastikan URL dapat dijangkau Midtrans tanpa halaman login Vercel. Snap memakai callback browser dan Status API. Rahasia server hanya berada di backend. Gunakan [dokumentasi Snap](https://docs.midtrans.com/docs/snap-snap-integration-guide) dan alat uji Sandbox.
6. Pastikan Cron Jobs menampilkan GET /api/cron dari vercel.json pada 01.00 UTC (08.00 WIB). Vercel mengirim CRON_SECRET sebagai Bearer. Pantau hasil checked dan failed, terutama bila ada transaksi tertunda.

## 4. Buat administrator

Daftarkan akun dari aplikasi dan konfirmasikan emailnya. Pemilik proyek harus mencocokkan email dan UUID di Authentication → Users. Ganti penanda UUID berikut menggunakan ID yang telah diverifikasi, kemudian jalankan di Supabase SQL Editor sebagai pemilik database.

```sql
update public.profiles as p
set role = 'admin'
from auth.users as u
where p.id = u.id
  and p.id = '<UUID_AKUN_TERVERIFIKASI>'::uuid
  and u.email_confirmed_at is not null
returning p.id, p.email, p.role;
```

Pastikan hasil tepat satu akun yang benar. Keluar lalu masuk melalui /admin/login. Untuk mencabut akses, set role ke customer untuk ID yang sama. Tidak ada password admin bawaan. Jangan gunakan perintah admin lokal untuk Supabase.

## 5. Verifikasi online

- Buka HTTPS dari jaringan lain. Pastikan logo dan produk dimuat serta data akun tidak tersimpan dalam cache publik.
- Uji registrasi dan email, pemulihan akun, akses pelanggan dan admin, unggahan Storage, perubahan CMS dan persistensi setelah redeploy.
- Pesan satu produk. Uji pembayaran sukses, tertunda dan batal di Sandbox. Cocokkan referensi, nominal, status dan reservasi dengan dashboard Midtrans. Uji pengiriman ulang notifikasi valid. Pastikan stok tetap benar.
- Proses pengiriman, cek resi dari akun pelanggan dan cocokkan laporan CSV.
- Setelah perubahan nyata berikutnya di main, cocokkan SHA commit dengan deployment baru di Vercel, tunggu status Ready dan periksa perubahan di domain publik. Deployment pertama saja belum membuktikan auto-deploy.
- Jika rilis bermasalah gunakan rollback deployment Vercel. Rollback kode tidak mengembalikan database. Buat cadangan sebelum migrasi.
