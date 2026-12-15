import EmbeddedPostgres from "embedded-postgres";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { randomBytes } from "node:crypto";
import postgres from "postgres";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { resolve } from "node:path";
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
let startupLog = "";
let ready = false;
const pg = new EmbeddedPostgres({
  databaseDir,
  port,
  user: "postgres",
  password: url.password,
  authMethod: "scram-sha-256",
  persistent: true,
  autoRehydrateSymlinks: true,
  initdbFlags: ["--encoding=UTF8"],
  // Semua klien lokal memakai TCP. Soket Unix tidak diperlukan di Windows.
  postgresFlags: ["-h", "127.0.0.1", "-c", "unix_socket_directories="],
  onLog(message) {
    if (!ready) startupLog = (startupLog + message).slice(-4096);
  },
});
if (!existsSync(databaseDir + "/PG_VERSION")) {
  console.log("Menyiapkan database CREAVOX di .local/pg …");
  await pg.initialise();
  startupLog = "";
}

// pg_ctl di Windows menjalankan postgres.exe dengan hak akses terbatas,
// termasuk ketika terminal induknya berjalan sebagai Administrator.
async function startWindowsDatabase() {
  const { pg_ctl: pgCtl } = await import("@embedded-postgres/windows-x64");
  const cluster = ["-D", resolve(databaseDir)];
  const status = spawnSync(pgCtl, ["status", ...cluster], { stdio: "ignore" });
  if (status.error) throw status.error;
  if (status.status === 0) {
    console.log("Database CREAVOX sudah berjalan.");
    return;
  }

  const log = resolve(".local/postgres.log");
  try {
    execFileSync(
      pgCtl,
      ["start", ...cluster, "-w", "-l", log, "-o", `-h 127.0.0.1 -p ${port}`],
      { stdio: "inherit" },
    );
  } catch (error) {
    throw new Error(`PostgreSQL gagal dimulai. Periksa ${log}`, {
      cause: error,
    });
  }
  // Saat Ctrl+C, exit-hook milik embedded-postgres dapat mendahului finally.
  // Hentikan hanya server yang dimulai oleh proses ini.
  process.once("exit", () => {
    const result = spawnSync(pgCtl, ["stop", ...cluster, "-m", "fast", "-w"], {
      stdio: "inherit",
    });
    if (result.status !== 0)
      console.error(`Periksa status PostgreSQL di ${log}`);
  });
}

console.log(`Menjalankan PostgreSQL di 127.0.0.1:${port} …`);
if (process.platform === "win32") {
  await startWindowsDatabase();
} else {
  try {
    await pg.start();
    ready = true;
    startupLog = "";
  } catch (error) {
    // embedded-postgres bisa memanggil reject() tanpa argumen saat proses mati.
    const detail =
      startupLog.trim() || (error instanceof Error && error.message);
    throw new Error(
      "PostgreSQL gagal dimulai. " +
        (detail || `Periksa port ${port} dan izin tulis folder .local.`),
    );
  }
}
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
  if (process.platform !== "win32") await pg.stop();
}
