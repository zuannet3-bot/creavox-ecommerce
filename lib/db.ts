import postgres, { type TransactionSql } from "postgres";
import { cache } from "react";
export const local =
  process.env.LOCAL_DEMO === "true" &&
  !process.env.VERCEL &&
  process.env.DATABASE_URL?.startsWith("postgres://postgres:") &&
  new URL(process.env.DATABASE_URL).hostname === "127.0.0.1";
export const appURL =
  process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const scope = globalThis as typeof globalThis & {
  storeDb?: ReturnType<typeof postgres>;
};
export function internal() {
  if (!process.env.DATABASE_URL) throw Error("DATABASE_URL belum diatur");
  return (scope.storeDb ??= postgres(process.env.DATABASE_URL, {
    ssl: local ? false : "verify-full",
    prepare: false,
    max: 5,
    idle_timeout: 15,
    connect_timeout: 10,
  }));
}
export type Tx = TransactionSql;
export async function db<T>(id: string | null, run: (sql: Tx) => Promise<T>) {
  return internal().begin(async (sql) => {
    await sql`set local role creavox_web`;
    await sql`select set_config('creavox.viewer',${id || ""},true)`;
    return run(sql);
  });
}
export const shop = cache(() =>
  db(null, async (sql) => ({
    content: (await sql`select * from site_contents limit 1`)[0],
    settings: (await sql`select * from store_settings limit 1`)[0],
    categories: await sql`select * from categories order by position,name`,
  })),
);
export class Notice extends Error {}
