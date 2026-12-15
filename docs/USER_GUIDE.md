# Panduan CREAVOX

## Pelanggan

1. Tekan **Daftar** dan masukkan nama, email serta kata sandi minimal delapan karakter. Pada Supabase buka email konfirmasi di browser yang sama. Jika lupa kata sandi, gunakan tautan pada halaman Masuk. Mode lokal tidak mengirim email.
2. Cari produk dari header atau pilih kategori. Di ponsel buka **Filter** di katalog. Isi rentang harga, pilih urutan, centang ketersediaan jika perlu lalu tekan **Terapkan Filter**.
3. Buka detail, lihat spesifikasi, pilih jumlah dan tambahkan ke keranjang. **Beli Sekarang** meneruskan seluruh isi keranjang ke checkout. Periksa kembali jumlah sebelum memesan.
4. Masuk ke akun. Kelola penerima di **Akun → Alamat Pengiriman**. Pilih alamat utama bila diperlukan. Semua metode pengiriman merupakan simulasi akademik. Ambil di Toko bertarif nol.
5. Pilih alamat dan layanan, periksa subtotal, diskon serta ongkir. Tekan **Buat Pesanan** sekali. Bila harga berubah, buka ulang keranjang.
6. Pada DEMO gunakan **Bayar DEMO (simulasi)**. Pada Sandbox gunakan instrumen uji resmi Midtrans. Jangan gunakan uang atau data kartu sungguhan. Setelah kembali, tekan **Periksa status** bila perlu.
7. Lihat **Akun → Pesanan Saya** untuk detail transaksi dan resi. Pembayaran dapat dilanjutkan selama masih memenuhi syarat. Pembatalan mandiri hanya sebelum Snap dibuat dan selama status menunggu pembayaran. Stok akan dilepas satu kali.
8. Tekan **Keluar** pada halaman akun setelah selesai.

## Administrator

Akses /admin/login memakai akun yang sudah dipromosikan oleh pengelola database. Ikuti [panduan deployment](DEPLOYMENT.md) untuk provisioning. Di ponsel buka menu kiri atas.

- **Kategori** mengatur nama, slug huruf kecil dengan tanda hubung, deskripsi, gambar dan urutan. Nonaktifkan kategori untuk menyembunyikan seluruh produknya.
- **Produk** mengatur SKU unik, slug, harga penuh, harga diskon opsional, stok tersedia, berat gram, deskripsi, spesifikasi dan gambar. Gambar pertama menjadi utama. Setelah tersimpan buka Edit, pilih Utama dan lepaskan centang Simpan pada gambar yang ingin dikeluarkan. Maksimal delapan gambar. Untuk unggahan besar, tambahkan secara bertahap (total 4 MB per formulir). Hapus produk dengan transaksi akan menonaktifkannya.
- **Promosi** memilih produk, persentase dan waktu WIB. Harga yang paling rendah berlaku satu kali. **Banner** menyediakan pratinjau setelah disimpan. Contoh tujuan internal yang diterima adalah `/products?category=kamera`, `/about` dan `/register`.
- **Konten Website** mengatur pengumuman, judul, gambar utama, deskripsi dan keunggulan yang dipisahkan dengan karakter |. **Pengaturan** menyimpan identitas dan kontak. Gunakan format internasional untuk WhatsApp dan URL HTTPS untuk media sosial. Ganti semua kontak contoh sebelum publikasi. **Layanan Kirim** mengatur tarif dan ketersediaan.
- **Pesanan**, **Pembayaran** dan **Pengiriman** memakai data pesanan yang sama. Cari berdasarkan nama atau nomor dan filter status. Pada pesanan lunas, konfirmasi kurir, proses, masukkan resi atau kode pickup, kirim dan selesaikan. Status pembayaran tidak bisa diubah manual. Tanda pemeriksaan pembayaran terlambat perlu ditindaklanjuti di dashboard Midtrans.
- **Pelanggan** membuka riwayat per pembeli. **Laporan** menampilkan ringkasan, tren dan produk terlaris. Terapkan rentang tanggal dan status sebelum menekan Ekspor CSV. Contoh transaksi DEMO ikut terhitung jika dijalankan pada database yang sama.
