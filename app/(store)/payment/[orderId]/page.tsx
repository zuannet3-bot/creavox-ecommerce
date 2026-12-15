import { Orders } from "@/components/orders";
export default async function Page({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  return <Orders id={(await params).orderId} mode="payment" />;
}
