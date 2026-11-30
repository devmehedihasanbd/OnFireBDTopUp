import Link from "next/link";
import FlameMark from "./FlameMark";
import { getSettings } from "@/lib/settings";
import { getCurrentCustomer } from "@/lib/customer-session";

export default async function Header() {
  const settings = await getSettings();
  const customer = await getCurrentCustomer();

  return (
    <header className="sticky top-0 z-40 border-b border-orange-500/15 bg-[#0c0a09]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          {settings.logoImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={settings.logoImage}
              alt={settings.storeName}
              className="h-10 w-10 rounded-xl object-cover"
            />
          ) : (
            <span className="animate-ember-glow flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-orange-700">
              <FlameMark className="h-6 w-6" />
            </span>
          )}
          <span className="leading-none">
            <span className="block text-xl font-black tracking-tight text-white">
              {settings.storeName}
              <span className="text-orange-500">.</span>
            </span>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-400/90">
              {settings.storeTagline}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 text-sm font-medium text-stone-300 md:flex">
          <Link href="/" className="rounded-lg px-3 py-2 hover:bg-white/5 hover:text-white">
            হোম
          </Link>
          <Link href="/#packs" className="rounded-lg px-3 py-2 hover:bg-white/5 hover:text-white">
            প্যাক
          </Link>
          <Link href="/orders" className="rounded-lg px-3 py-2 hover:bg-white/5 hover:text-white">
            আমার অর্ডার
          </Link>
          <Link href="/track" className="rounded-lg px-3 py-2 hover:bg-white/5 hover:text-white">
            ট্র্যাক অর্ডার
          </Link>
          <Link
            href="/page/tutorials"
            className="rounded-lg px-3 py-2 hover:bg-white/5 hover:text-white"
          >
            টিউটোরিয়াল
          </Link>
          <Link
            href="/page/contact-us"
            className="rounded-lg px-3 py-2 hover:bg-white/5 hover:text-white"
          >
            যোগাযোগ
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/track"
            className="rounded-lg px-3 py-2 text-sm font-medium text-stone-300 hover:bg-white/5 hover:text-white md:hidden"
          >
            ট্র্যাক
          </Link>
          {customer ? (
            <Link
              href="/account"
              className="rounded-full bg-orange-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-orange-500/25 hover:bg-orange-600"
            >
              {customer.name.split(" ")[0]} · অ্যাকাউন্ট
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-orange-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-orange-500/25 hover:bg-orange-600"
            >
              লগইন
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
