import EmbeddedPostgres from "embedded-postgres";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { randomBytes } from "node:crypto";
import postgres from "postgres";
import { spawn } from "node:child_process";
if (process.env.VERCEL) throw Error("Hanya untuk komputer lokal");
const port = 55439,
  databaseDir = "./.local/pg";
mkdirSync(".local", { recursive: true, mode: 0o700 });
if (!existsSync(".env.local")) {
  const secret = () => randomBytes(32).toString("hex");
  writeFileSync(
    ".env.local",
    `LOCAL_DEMO=true
NEXT_PUBLIC_APP_URL=http://localhost:3000
PAYMENT_MODE=demo
DATABASE_URL=postgres://postgres:${secret()}@127.0.0.1:${port}/postgres
CRON_SECRET=${secret()}
`,
    { mode: 0o600, flag: "wx" },
  );
}
process.loadEnvFile(".env.local");
const url = new URL(process.env.DATABASE_URL);
if (
  process.env.LOCAL_DEMO !== "true" ||
  url.hostname !== "127.0.0.1" ||
  url.port !== String(port)
)
  throw Error("Konfigurasi bukan lokal");
const pg = new EmbeddedPostgres({
  databaseDir,
  port,
  user: "postgres",
  password: url.password,
  authMethod: "scram-sha-256",
  persistent: true,
  autoRehydrateSymlinks: true,
  postgresFlags: ["-h", "127.0.0.1", "-k", process.cwd() + "/.local"],
  onLog: () => {},
});
if (!existsSync(databaseDir + "/PG_VERSION")) await pg.initialise();
await pg.start();
const sql = postgres(url.href, { onnotice: () => {} });
try {
  if (!(await sql`select to_regclass('public.profiles') ready`)[0].ready) {
    await sql.begin(async (tx) => {
      await tx.unsafe(`create role anon;create role authenticated;create schema auth;
 create table auth.users(id uuid primary key default gen_random_uuid(),email text unique,raw_user_meta_data jsonb,digest text);
 create table auth.sessions(hash text primary key,user_id uuid references auth.users,expires_at timestamptz default now()+interval '1 day');
 create table auth.media(id uuid primary key, image bytea not null);`);
      for (const f of [
        "migrations/001_store",
        "migrations/002_checkout",
        "migrations/004_integrity",
        "seed",
      ])
        await tx.unsafe(readFileSync("supabase/" + f + ".sql", "utf8"));
    });
  }
  await sql.end();
  const child = spawn(
    "npm",
    [
      "run",
      process.argv.includes("--start") ? "start" : "dev",
      "--",
      "-H",
      "127.0.0.1",
    ],
    { stdio: "inherit", shell: process.platform === "win32" },
  );
  for (const s of ["SIGTERM", "SIGINT"]) process.on(s, () => child.kill(s));
  await new Promise((resolve) => child.once("exit", resolve));
} finally {
  await sql.end();
  await pg.stop();
}
