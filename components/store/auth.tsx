import Link from "next/link";
import { Form } from "@/components/ui/forms";
import { Brand } from "@/components/ui/shared";
import { local } from "@/lib/db";
export const titles: Record<string, string> = {
  login: "Masuk",
  register: "Daftar",
  "forgot-password": "Lupa kata sandi",
  "reset-password": "Atur ulang kata sandi",
  "admin-login": "Masuk Administrator",
};
export function Auth({
  page,
  expired,
  checkout,
}: {
  page: string;
  expired?: boolean;
  checkout?: boolean;
}) {
  const register = page === "register",
    forgot = page === "forgot-password",
    reset = page === "reset-password",
    admin = page === "admin-login";
  return (
    <div className="panel stack max-w-md mx-auto my-10">
      {admin && <Brand />}
      <h1>{titles[page]}</h1>
      {expired && <p>Tautan tidak valid atau sudah kedaluwarsa.</p>}
      {forgot && local ? (
        <p>
          Pemulihan email memerlukan Supabase Auth. Mode lokal tidak mengirim
          email.
        </p>
      ) : (
        <Form
          action={admin ? page : forgot ? "forgot" : reset ? "reset" : page}
          label={
            forgot
              ? "Kirim tautan"
              : reset
                ? "Simpan kata sandi"
                : register
                  ? "Buat akun"
                  : "Masuk"
          }
        >
          {checkout && <input type="hidden" name="checkout" value="1" />}
          {register && (
            <label>
              Nama lengkap
              <input
                name="full_name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
              />
            </label>
          )}
          {!reset && (
            <label>
              Email
              <input name="email" type="email" autoComplete="email" required />
            </label>
          )}
          {!forgot && (
            <label>
              Kata sandi
              <input
                type="password"
                name="password"
                required
                autoComplete={
                  register || reset ? "new-password" : "current-password"
                }
                minLength={8}
                maxLength={128}
                placeholder="Minimal 8 karakter"
              />
            </label>
          )}
          {!register && !reset && !forgot && (
            <Link href="/forgot-password" className="link">
              Lupa kata sandi?
            </Link>
          )}
        </Form>
      )}
      {!admin &&
        (page === "login" ? (
          <p>
            Belum punya akun?{" "}
            <Link href="/register" className="link">
              Daftar
            </Link>
          </p>
        ) : (
          <Link href="/login" className="link">
            Kembali ke halaman masuk
          </Link>
        ))}
    </div>
  );
}
