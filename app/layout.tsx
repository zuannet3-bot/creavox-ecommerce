import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "./globals.css";
import { Toaster } from "sonner";
import { appURL } from "@/lib/db";
export const metadata = {
  metadataBase: new URL(appURL),
  title: {
    default: "CREAVOX — Gear Up. Create More.",
    template: "%s | CREAVOX",
  },
  description:
    "Toko kamera, lensa dan perlengkapan produksi untuk kreator Indonesia.",
  openGraph: {
    title: "CREAVOX — Gear Up. Create More.",
    images: ["/images/hero.webp"],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        {children}
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
