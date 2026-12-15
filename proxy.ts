import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return response;
  const client = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(items) {
          for (const i of items) request.cookies.set(i.name, i.value);
          response = NextResponse.next({ request });
          for (const i of items)
            response.cookies.set(i.name, i.value, {
              ...i.options,
              httpOnly: true,
              secure: request.nextUrl.protocol === "https:",
            });
          response.headers.set("Cache-Control", "private, no-store");
        },
      },
    },
  );
  await client.auth.getClaims();
  return response;
}
export const config = {
  matcher: ["/((?!_next/|images/|api/webhook|api/cron|logo.svg|icon.svg).*)"],
};
