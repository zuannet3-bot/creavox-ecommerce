export const money = (n: number | string) =>
  "Rp" + Number(n).toLocaleString("id-ID");
export const date = (d: Date) =>
  new Date(d).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }) + " WIB";
export const statuses: Record<string, string> = {
  pending_payment: "Menunggu pembayaran",
  paid: "Dibayar",
  processing: "Diproses",
  shipped: "Dikirim",
  completed: "Selesai",
  cancelled: "Dibatalkan",
  expired: "Kedaluwarsa",
  failed: "Gagal",
  pending: "Menunggu",
};
export type Product = {
  id: string;
  name: string;
  sku: string;
  slug: string;
  description: string;
  specifications: string;
  category: string;
  category_slug: string;
  price: number;
  effective: number;
  images: string[];
  stock: number;
  weight: number;
  quantity: number;
  is_active: boolean;
  category_active: boolean;
};
export type Query = Promise<Record<string, string>>;
