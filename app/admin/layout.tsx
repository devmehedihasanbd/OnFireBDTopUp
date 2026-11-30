import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import FlameMark from "@/components/FlameMark";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/packages", label: "Packages" },
  { href: "/admin/banners", label: "Banners" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/settings", label: "Settings" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return (
    <div className="flex min-h-screen bg-[#0c0a09] text-stone-100">
      <aside className="flex w-56 shrink-0 flex-col border-r border-white/10 bg-[#090807] p-4">
        <Link href="/admin" className="flex items-center gap-2 px-2 py-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-orange-700">
            <FlameMark className="h-5 w-5" />
          </span>
          <span className="leading-none">
            <span className="block font-black text-white">
              On Fire<span className="text-orange-500">.</span>
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-orange-400/90">
              Admin
            </span>
          </span>
        </Link>
        <nav className="mt-6 space-y-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-stone-300 hover:bg-white/5 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-1 pt-6">
          <Link
            href="/"
            target="_blank"
            className="block rounded-lg px-3 py-2.5 text-sm font-medium text-stone-400 hover:bg-white/5 hover:text-white"
          >
            সাইট দেখুন ↗
          </Link>
          <form
            action={async () => {
              "use server";
              const { cookies } = await import("next/headers");
              const jar = await cookies();
              jar.delete("onfire_admin");
              const { redirect } = await import("next/navigation");
              redirect("/admin/login");
            }}
          >
            <button
              type="submit"
              className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-300 hover:bg-red-500/10"
            >
              লগআউট
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-6">{children}</main>
    </div>
  );
}
