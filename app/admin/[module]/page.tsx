import { requireUser } from "@/lib/auth";
import { menu, tables } from "@/lib/modules";
import { Query } from "@/lib/format";
import { Form, Drawer } from "@/components/ui/forms";
import { Brand } from "@/components/ui/shared";
import { Orders } from "@/components/orders";
import { Editor } from "@/components/admin/editor";
import { Dashboard, Customers } from "@/components/admin/dashboard";
import {
  LayoutDashboard,
  Camera,
  LayoutGrid,
  Package,
  CreditCard,
  Truck,
  Users,
  ImageIcon,
  Tags,
  FileText,
  ChartColumn,
  Settings,
  MapPin,
  Menu,
} from "lucide-react";
import { notFound } from "next/navigation";
import Link from "next/link";
const icons = [
  LayoutDashboard,
  Camera,
  LayoutGrid,
  Package,
  CreditCard,
  Truck,
  Users,
  ImageIcon,
  Tags,
  FileText,
  ChartColumn,
  Settings,
  MapPin,
];
export default async function Admin({
  params,
  searchParams,
}: {
  params: Promise<{ module: string }>;
  searchParams: Query;
}) {
  const u = await requireUser(true),
    { module: m } = await params,
    q = await searchParams;
  if (!Object.hasOwn(menu, m)) notFound();
  const nav = (
    <nav className="adminnav">
      <Brand />
      {Object.entries(menu).map(([k, v], i) => {
        const Icon = icons[i];
        return (
          <Link
            key={k}
            href={"/admin/" + k}
            className={m === k ? "bg-blue-50 text-primary" : ""}
          >
            <Icon size={18} />
            {v}
          </Link>
        );
      })}
      <Form action="logout" variant="outline" label="Keluar" />
    </nav>
  );
  return (
    <div className="admin">
      <aside>{nav}</aside>
      <main className="min-w-0">
        <div className="row border-b bg-white px-5 py-3">
          <div className="lg:hidden">
            <Drawer title="Navigasi" trigger={<Menu />}>
              {nav}
            </Drawer>
          </div>
          <span>Admin / {menu[m]}</span>
          <b>{u.full_name}</b>
        </div>
        <section className="p-4 md:p-8 max-w-[1450px] mx-auto">
          <h1 className="mb-6">{menu[m]}</h1>
          {Object.hasOwn(tables, m) ? (
            <Editor module={m} q={q} uid={u.id} />
          ) : ["dashboard", "reports"].includes(m) ? (
            <Dashboard uid={u.id} q={q} full={m === "reports"} />
          ) : m === "customers" ? (
            <Customers uid={u.id} q={q} />
          ) : (
            <Orders q={q} admin mode={m} id={q.id} />
          )}
        </section>
      </main>
    </div>
  );
}
