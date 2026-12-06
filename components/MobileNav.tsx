"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Small inline SVG icons (reference style: outline stroke icons). */
function HomeIcon({ className = "h-[22px] w-[22px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
      <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </svg>
  );
}

function OrdersIcon({ className = "h-[22px] w-[22px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z" />
      <path d="M3 9l2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9" />
      <path d="M12 3v6" />
    </svg>
  );
}

function WalletIcon({ className = "h-[22px] w-[22px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
      <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
    </svg>
  );
}

function ProfileIcon({ className = "h-[22px] w-[22px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function PlusIcon({ className = "h-[26px] w-[26px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

/**
 * Bottom navigation — ALWAYS visible, fixed to the bottom of the
 * viewport on every storefront page and every screen size: 5 items —
 * Home / My Orders / Add Money (raised purple + circle in the
 * centre) / Wallet / Profile. The current page's item is purple;
 * the rest are slate grey. Active item also gets aria-current.
 */
const ITEMS = [
  { href: "/", label: "Home", icon: HomeIcon, centre: false },
  { href: "/orders", label: "My Orders", icon: OrdersIcon, centre: false },
  { href: "/add-funds", label: "Add Money", icon: PlusIcon, centre: true },
  { href: "/transactions", label: "Wallet", icon: WalletIcon, centre: false },
  { href: "/account", label: "Profile", icon: ProfileIcon, centre: false },
];

export default function MobileNav() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  return (
    <nav
      aria-label="মোবাইল নেভিগেশন"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="grid grid-cols-5">
        {ITEMS.map((item) =>
          item.centre ? (
            <li key={item.href} className="flex flex-col items-center">
              <Link
                href={item.href}
                aria-label={item.label}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-white shadow-[0_0_0_4px_#fff,0_10px_15px_-3px_rgba(15,23,42,0.18)] transition hover:bg-brand-600 active:scale-95"
              >
                <PlusIcon />
              </Link>
              <span
                className={`py-1 text-[11px] font-bold ${
                  isActive(item.href) ? "text-brand-600" : "text-slate-500"
                }`}
              >
                {item.label}
              </span>
            </li>
          ) : (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold transition ${
                  isActive(item.href)
                    ? "text-brand-600"
                    : "text-slate-500 hover:text-brand-500"
                }`}
              >
                <item.icon />
                {item.label}
              </Link>
            </li>
          )
        )}
      </ul>
    </nav>
  );
}
