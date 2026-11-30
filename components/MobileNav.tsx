import Link from "next/link";

/**
 * Mobile-only bottom navigation: Home / My Orders / Add Money (centre
 * raised button) / Wallet / Profile. Hidden on desktop.
 */
const ITEMS = [
  { href: "/", label: "হোম", icon: "🏠", centre: false },
  { href: "/orders", label: "মাই অর্ডার", icon: "🧾", centre: false },
  { href: "/add-funds", label: "অ্যাড মানি", icon: "+", centre: true },
  { href: "/transactions", label: "ওয়ালেট", icon: "👛", centre: false },
  { href: "/account", label: "প্রোফাইল", icon: "👤", centre: false },
];

export default function MobileNav() {
  return (
    <nav
      aria-label="মোবাইল নেভিগেশন"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0c0a09]/95 backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-5">
        {ITEMS.map((item) =>
          item.centre ? (
            <li key={item.href} className="flex flex-col items-center">
              <Link
                href={item.href}
                aria-label={item.label}
                className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-orange-500 text-2xl font-black text-white shadow-lg shadow-orange-500/40 transition hover:bg-orange-600"
              >
                <span aria-hidden="true" className="leading-none">
                  +
                </span>
              </Link>
              <span className="py-1 text-[11px] font-bold text-stone-300">
                {item.label}
              </span>
            </li>
          ) : (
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
          )
        )}
      </ul>
    </nav>
  );
}
