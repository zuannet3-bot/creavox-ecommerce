import { Auth, titles } from "@/components/store/auth";
import { notFound } from "next/navigation";
import { Query } from "@/lib/format";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ account: string }>;
  searchParams: Query;
}) {
  const { account } = await params;
  if (!Object.hasOwn(titles, account) || account === "admin-login") notFound();
  return (
    <Auth
      page={account}
      checkout={!!(await searchParams).checkout}
      expired={!!(await searchParams).expired}
    />
  );
}
