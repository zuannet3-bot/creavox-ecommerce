import { merge } from "./cart";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { cache } from "react";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { z } from "zod";
import { appURL, db, internal, local, Notice } from "./db";
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const derive = async (pass: string, salt: string) =>
  (await promisify(scrypt)(pass, salt, 64)) as Buffer;
export async function supabase() {
  const jar = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => jar.getAll(),
        setAll(values) {
          try {
            for (const { name, value, options } of values)
              jar.set(name, value, {
                ...options,
                httpOnly: true,
                secure: appURL.startsWith("https"),
              });
          } catch {
            /* Proxy menangani penyegaran pada Server Components. */
          }
        },
      },
    },
  );
}
export const user = cache(async () => {
  let id: string | undefined;
  if (local) {
    const token = (await cookies()).get("cv_session")?.value;
    if (token)
      id = (
        await internal()`select user_id from auth.sessions where hash=${hash(token)} and expires_at>now()`
      )[0]?.user_id;
  } else id = (await (await supabase()).auth.getUser()).data.user?.id;
  if (!id) return null;
  return db(
    id,
    async (sql) =>
      (await sql`select * from profiles where id=viewer()`)[0] || null,
  );
});
export async function requireUser(admin = false) {
  const u = await user();
  if (!u || (admin && u.role !== "admin"))
    redirect(admin ? "/admin/login" : "/login");
  return u;
}
export async function authenticate(action: string, f: FormData) {
  const jar = await cookies();
  if (action === "logout") {
    if (local) {
      await internal()`delete from auth.sessions where hash=${hash(jar.get("cv_session")?.value || "")}`;
      jar.delete("cv_session");
    } else await (await supabase()).auth.signOut();
    return { to: "/" };
  }
  if (action === "reset") {
    if (local)
      throw new Notice("Pemulihan melalui email memerlukan Supabase Auth.");
    const password = z.string().min(8).max(128).parse(f.get("password"));
    const { error } = await (await supabase()).auth.updateUser({ password });
    if (error) throw new Notice("Tautan sudah kedaluwarsa. Minta tautan baru.");
    return { to: "/profile" };
  }
  const email = z.email().max(254).parse(f.get("email")).toLowerCase();
  // Satu penghitung per email berlaku lintas instance Vercel.
  const [attempt] =
    await internal()`insert into auth_limits(subject) values(${hash(email)})
 on conflict(subject) do update set
 attempts=case when auth_limits.since<now()-interval '10 minutes' then 1 else auth_limits.attempts+1 end,
 since=case when auth_limits.since<now()-interval '10 minutes' then now() else auth_limits.since end
 returning attempts`;
  if (attempt.attempts > 15)
    throw new Notice("Terlalu banyak percobaan. Coba lagi dalam 10 menit.");
  const callback = appURL + "/auth/callback";
  if (action === "forgot") {
    if (local)
      throw new Notice("Pengiriman email belum tersedia dalam mode lokal.");
    const { error } = await (
      await supabase()
    ).auth.resetPasswordForEmail(email, {
      redirectTo: callback + "?recovery=1",
    });
    if (error) throw new Notice("Permintaan gagal. Coba lagi nanti.");
    return { message: "Periksa kotak masuk jika email terdaftar." };
  }
  const password = z.string().min(8).max(128).parse(f.get("password"));
  const full_name =
    action === "register"
      ? z.string().trim().min(2).max(100).parse(f.get("full_name"))
      : "";
  const invalid = new Notice(
    "Email atau kata sandi tidak sesuai. Pastikan akun sudah dikonfirmasi.",
  );
  let id: string;
  if (local) {
    const sql = internal();
    if (action === "register") {
      const salt = randomBytes(16).toString("hex");
      const digest =
        salt + ":" + (await derive(password, salt)).toString("hex");
      await sql`insert into auth.users(email,digest,raw_user_meta_data) values(${email},${digest},${sql.json({ full_name })})`;
    }
    const [row] =
      await sql`select id,digest from auth.users where email=${email}`;
    const [salt, key] = (row?.digest || ":").split(":");
    const check = await derive(password, salt);
    if (!row || !timingSafeEqual(check, Buffer.from(key, "hex"))) throw invalid;
    id = row.id;
    const token = randomBytes(32).toString("hex");
    await sql`insert into auth.sessions(hash,user_id) values(${hash(token)},${id})`;
    jar.set("cv_session", token, {
      sameSite: "lax",
      httpOnly: true,
      maxAge: 86400,
      path: "/",
    });
  } else {
    const { auth } = await supabase();
    const { data, error } =
      action === "register"
        ? await auth.signUp({
            email,
            password,
            options: { data: { full_name }, emailRedirectTo: callback },
          })
        : await auth.signInWithPassword({ email, password });
    if (error) throw invalid;
    if (!data.session)
      return { message: "Periksa email untuk mengonfirmasi akun Anda." };
    id = data.session.user.id;
  }
  if (action === "admin-login") {
    if (
      !(await db(id, async (sql) => (await sql`select is_manager() ok`)[0].ok))
    ) {
      await authenticate("logout", f);
      throw new Notice("Akses khusus administrator.");
    }
    return { to: "/admin/dashboard" };
  }
  await merge(id);
  return { to: f.has("checkout") ? "/checkout" : "/" };
}
