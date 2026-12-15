import { requireUser } from "@/lib/auth";
import { Form } from "@/components/ui/forms";
import { Heading } from "@/components/ui/shared";
import Link from "next/link";
export default async function Profile() {
  const u = await requireUser();
  return (
    <>
      <Heading title="Akun Saya" />
      <div className="split">
        <section className="panel">
          <Form action="profile">
            <h2>Profil</h2>
            <p>{u.email}</p>
            <label>
              Nama lengkap
              <input
                name="full_name"
                required
                minLength={2}
                defaultValue={u.full_name}
              />
            </label>
            <label>
              Nomor telepon
              <input name="phone" type="tel" required defaultValue={u.phone} />
            </label>
          </Form>
        </section>
        <section className="panel stack">
          <Link className="link" href="/orders">
            Pesanan Saya
          </Link>
          <Link className="link" href="/profile/addresses">
            Alamat Pengiriman
          </Link>
          {u.role === "admin" && (
            <Link className="link" href="/admin/dashboard">
              Dashboard Administrator
            </Link>
          )}
          <Form action="logout" variant="outline" label="Keluar" />
        </section>
      </div>
    </>
  );
}
