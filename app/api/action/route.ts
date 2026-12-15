import { appURL, local, Notice } from "@/lib/db";
import { act } from "@/lib/actions";
import { z } from "zod";
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin !== appURL && !(local && origin === "http://127.0.0.1:3000"))
    return new Response(null, { status: 403 });
  if (Number(req.headers.get("content-length")) > 4400000)
    return Response.json(
      { error: "Ukuran total berkas melebihi 4 MB." },
      { status: 413 },
    );
  try {
    return Response.json(await act(await req.formData()));
  } catch (err) {
    const e = err as Error & { code: string };
    const error =
      e instanceof Notice
        ? e.message
        : e instanceof z.ZodError
          ? "Periksa kembali format dan kelengkapan data."
          : e.code === "23505"
            ? "Data unik sudah terdaftar."
            : e.code === "23503"
              ? "Data masih digunakan. Nonaktifkan entri ini."
              : e.code === "23514"
                ? "Periksa harga, stok, atau rentang waktu."
                : ["stock", "changed"].includes(e.message)
                  ? "Stok atau total berubah. Periksa kembali keranjang."
                  : "Permintaan gagal. Silakan coba lagi.";
    return Response.json(
      { error },
      { status: error.includes("Akses khusus") ? 403 : 400 },
    );
  }
}
