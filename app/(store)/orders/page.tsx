import { Orders } from "@/components/orders";
import { Query } from "@/lib/format";
export default async function Page({ searchParams }: { searchParams: Query }) {
  return <Orders q={await searchParams} />;
}
