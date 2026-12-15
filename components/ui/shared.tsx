import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import { Button } from "./button";
export function Brand({
  name = "CREAVOX",
  logo = "/logo.svg",
}: {
  name?: string;
  logo?: string;
}) {
  return (
    <Link className="brand" href="/">
      <Image src={logo} alt="" width={38} height={38} />
      {name}
    </Link>
  );
}
export function Heading({
  title,
  parent,
}: {
  title: string;
  parent?: [string, string];
}) {
  return (
    <>
      <nav className="crumb">
        <Link href="/">Beranda</Link>
        <ChevronRight />
        {parent && (
          <>
            <Link href={parent[1]}>{parent[0]}</Link>
            <ChevronRight />
          </>
        )}
        {title}
      </nav>
      <h1 className="mb-6">{title}</h1>
    </>
  );
}
export function Pager({
  page,
  total,
  params,
  limit = 12,
}: {
  page: number;
  total: number;
  params: Record<string, string>;
  limit?: number;
}) {
  const href = (p: number) =>
    "?" + new URLSearchParams({ ...params, page: String(p) });
  return total > limit ? (
    <nav className="flex gap-3 items-center justify-center my-6">
      {page > 1 && (
        <Button asChild variant="outline">
          <Link href={href(page - 1)}>Kembali</Link>
        </Button>
      )}
      {page} / {Math.ceil(total / limit)}
      {page * limit < total && (
        <Button asChild>
          <Link href={href(page + 1)}>Lanjut</Link>
        </Button>
      )}
    </nav>
  ) : null;
}
