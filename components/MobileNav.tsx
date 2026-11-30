import Link from "next/link";

/**
 * Mobile-only bottom navigation (mirrors the reference site's bottom
 * nav: Home / My Orders / Add Money / Profile). Hidden on desktop.
 */
const ITEMS = [
  { href: "/", label: "হোম", icon: "🏠" },
  { href: "/#packs", label: "প্যাক", icon: "💎" },
  { href: "/track", label: "ট্র্যাক", icon: "🔍" },
  { href: "/orders", label: "অর্ডার", icon: "🧾" },
  { href: "/account", label: "অ্যাকাউন্ট", icon: "👤" },
];

export default function MobileNav() {
  return (
    <nav
      aria-label="মোবাইল নেভিগেশন"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0c0a09]/95 backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-5">
        {ITEMS.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold text-stone-300 hover:text-orange-400"
            >
              <span aria-hidden="true" className="text-lg leading-none">
                {item.icon}
              </span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
