import postgres from "postgres";
if (
  process.env.LOCAL_DEMO !== "true" ||
  new URL(process.env.DATABASE_URL).hostname !== "127.0.0.1" ||
  process.env.VERCEL
)
  throw Error("Khusus lokal");
const sql = postgres(process.env.DATABASE_URL);
const rows =
  await sql`update profiles set role='admin' where email=${process.argv[2] || ""} returning id`;
console.log(rows.length ? "Administrator diaktifkan" : "Email belum terdaftar");
await sql.end();
