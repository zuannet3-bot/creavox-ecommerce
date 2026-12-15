import { appURL, local } from "@/lib/db";
import { merge } from "@/lib/cart";
import { supabase } from "@/lib/auth";
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams,
    code = q.get("code");
  if (!local && code) {
    const { data, error } = await (
      await supabase()
    ).auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      await merge(data.user.id);
      return Response.redirect(
        appURL + (q.has("recovery") ? "/reset-password" : "/profile"),
      );
    }
  }
  return Response.redirect(appURL + "/login?expired=1");
}
