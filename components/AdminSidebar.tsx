"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import FlameMark from "@/components/FlameMark";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/packages", label: "Packages" },
  { href: "/admin/promos", label: "Promos" },
  { href: "/admin/banners", label: "Banners" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/settings", label: "Settings" },
];

/**
 * Admin sidebar. On desktop (md+) it is the fixed 224 px rail as
 * before. On phones it collapses to a top bar with a menu button;
 * the rail becomes a slide-in drawer with a backdrop, so the
 * content keeps (almost) the full 360 px width. The owner manages
 * the store from his phone, so nav links also carry a violet
 * active state + aria-current="page".
 */
export default function AdminSidebar({
  logoutAction,
}: {
  /** Server action (from the layout) that clears the admin cookie. */
  logoutAction: () => Promise<void>;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) =>
    href === "/admin"
      ? pathname === "/admin"
      : pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-brand-500 to-brand-700">
            <FlameMark className="h-5 w-5" />
          </span>
          <span className="leading-none">
            <span className="block font-black text-slate-900">
              On Fire<span className="text-brand-500">.</span>
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-500">
              Admin
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="admin-sidebar"
          aria-label={open ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-xl font-black text-slate-700"
        >
          {open ? "✕" : "☰"}
        </button>
      </div>

      {/* Backdrop (mobile drawer only) */}
      {open && (
        <button
          type="button"
          aria-label="মেনু বন্ধ করুন"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/40 md:hidden"
        />
      )}

      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-4 transition-transform md:static md:z-auto md:w-56 md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Drawer header (mobile only — the drawer covers the top bar,
            so it needs its own close button). */}
        <div className="flex items-center justify-between px-2 py-2 md:hidden">
          <span className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-brand-500 to-brand-700">
              <FlameMark className="h-5 w-5" />
            </span>
            <span className="leading-none">
              <span className="block font-black text-slate-900">
                On Fire<span className="text-brand-500">.</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-500">
                Admin
              </span>
            </span>
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="মেনু বন্ধ করুন"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-xl font-black text-slate-700"
          >
            ✕
          </button>
        </div>
        <Link
          href="/admin"
          onClick={() => setOpen(false)}
          className="hidden items-center gap-2 px-2 py-2 md:flex"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-brand-500 to-brand-700">
            <FlameMark className="h-5 w-5" />
          </span>
          <span className="leading-none">
            <span className="block font-black text-slate-900">
              On Fire<span className="text-brand-500">.</span>
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-500">
              Admin
            </span>
          </span>
        </Link>
        <nav className="mt-2 space-y-1 md:mt-6">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive(item.href)
                  ? "bg-brand-500/10 font-bold text-brand-700"
                  : "text-slate-600 hover:bg-brand-50 hover:text-brand-700"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-1 pt-6">
          <Link
            href="/"
            target="_blank"
            className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            সাইট দেখুন ↗
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50"
            >
              লগআউট
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
