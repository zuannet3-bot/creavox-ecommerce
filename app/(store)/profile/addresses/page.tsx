import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Form } from "@/components/ui/forms";
import { Heading } from "@/components/ui/shared";
import { Query } from "@/lib/format";
import Link from "next/link";
export default async function Addresses({
  searchParams,
}: {
  searchParams: Query;
}) {
  const u = await requireUser(),
    q = await searchParams;
  const list = await db(
      u.id,
      (sql) =>
        sql`select * from addresses where user_id=viewer() order by is_primary desc,recipient`,
    ),
    item = list.find((x) => x.id === q.edit);
  return (
    <>
      <Heading title="Alamat Pengiriman" parent={["Akun", "/profile"]} />
      <div className="split">
        <section className="stack">
          {!list.length && <p className="empty">Belum ada alamat.</p>}
          {list.map((x) => (
            <div className="panel stack" key={x.id}>
              <h3>
                {x.recipient} {x.is_primary && "· Utama"}
              </h3>
              <p>
                {x.address} · {x.phone}
              </p>
              <div className="row">
                <Link href={"?edit=" + x.id} className="link">
                  Edit
                </Link>
                <Form
                  action="deleteAddress"
                  id={x.id}
                  confirm="Hapus alamat ini?"
                  variant="danger"
                  label="Hapus"
                />
              </div>
            </div>
          ))}
          <Link className="link" href="/cart">
            Kembali ke keranjang
          </Link>
        </section>
        <div className="panel">
          <Form key={item?.id || "new"} action="address" id={item?.id}>
            <h2>{item ? "Edit" : "Tambah"} Alamat</h2>
            <label>
              Nama penerima
              <input
                name="recipient"
                required
                defaultValue={item?.recipient || u.full_name}
              />
            </label>
            <label>
              Nomor telepon
              <input
                name="phone"
                required
                type="tel"
                defaultValue={item?.phone || u.phone}
              />
            </label>
            <label>
              Alamat lengkap
              <textarea
                name="address"
                required
                minLength={10}
                placeholder="Jalan, kecamatan, kota, provinsi, kode pos"
                defaultValue={item?.address}
              />
            </label>
            <label className="check">
              <input
                type="checkbox"
                name="primary"
                defaultChecked={item?.is_primary || !list.length}
              />
              Alamat utama
            </label>
            {q.checkout && <input type="hidden" name="checkout" value="1" />}
          </Form>
        </div>
      </div>
    </>
  );
}
