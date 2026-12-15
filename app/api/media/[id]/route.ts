import { internal, local } from "@/lib/db";
import { z } from "zod";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (local && z.uuid().safeParse(id).success) {
    const [file] =
      await internal()`select image from auth.media where id=${id}`;
    if (file)
      return new Response(new Uint8Array(file.image), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "public,max-age=31536000,immutable",
        },
      });
  }
  return new Response(null, { status: 404 });
}
