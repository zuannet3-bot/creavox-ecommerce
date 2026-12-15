export const menu: Record<string, string> = {
  dashboard: "Dashboard",
  products: "Produk",
  categories: "Kategori",
  orders: "Pesanan",
  payments: "Pembayaran",
  shipping: "Pengiriman",
  customers: "Pelanggan",
  banners: "Banner",
  promotions: "Promosi",
  contents: "Konten Website",
  reports: "Laporan",
  settings: "Pengaturan",
  methods: "Layanan Kirim",
};
export const tables: Record<string, string> = {
  products: "products",
  categories: "categories",
  promotions: "promotions",
  banners: "banners",
  settings: "store_settings",
  contents: "site_contents",
  methods: "shipping_methods",
};
export const labels: Record<string, string> = {
  name: "Nama",
  sku: "SKU",
  slug: "Slug",
  description: "Deskripsi",
  category_id: "Kategori",
  price: "Harga (Rp)",
  discount_price: "Harga diskon (opsional)",
  stock: "Stok tersedia",
  weight: "Berat (gram)",
  specifications: "Spesifikasi",
  is_active: "Aktif",
  is_featured: "Produk unggulan",
  images: "Galeri produk",
  image: "Gambar",
  position: "Urutan",
  percent: "Diskon (%)",
  starts_at: "Mulai (WIB)",
  ends_at: "Selesai (WIB)",
  products: "Produk peserta",
  title: "Judul",
  subtitle: "Subjudul",
  button: "Teks tombol",
  href: "Tujuan tombol",
  headline: "Judul utama",
  hero_image: "Gambar utama",
  cta: "Teks tombol utama",
  about: "Tentang Kami",
  announcement: "Pengumuman",
  benefits: "Keunggulan (pisahkan dengan |)",
  footer: "Informasi footer",
  email: "Email",
  phone: "Telepon",
  address: "Alamat",
  logo: "Logo",
  tagline: "Tagline",
  instagram: "URL Instagram",
  tiktok: "URL TikTok",
  whatsapp: "WhatsApp",
  cost: "Tarif (Rp)",
};
export const fields: Record<string, string[]> = {
  products:
    "name sku slug category_id price discount_price stock weight description specifications images is_active is_featured".split(
      " ",
    ),
  categories: "name slug description image position is_active".split(" "),
  banners: "title subtitle button href image position is_active".split(" "),
  promotions: "name percent starts_at ends_at products is_active".split(" "),
  contents:
    "headline subtitle cta hero_image announcement description about benefits footer".split(
      " ",
    ),
  settings:
    "name logo tagline email phone whatsapp address instagram tiktok".split(
      " ",
    ),
  methods: ["name", "cost", "is_active"],
};
export const media = ["images", "image", "logo", "hero_image"];
export const numeric = [
  "price",
  "discount_price",
  "weight",
  "stock",
  "cost",
  "position",
  "percent",
];
export const optional = [
  "discount_price",
  "instagram",
  "whatsapp",
  "tiktok",
  "announcement",
];
export const single = ["settings", "contents"];
