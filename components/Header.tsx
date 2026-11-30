import Link from "next/link";
import FlameMark from "./FlameMark";
import { getSettings } from "@/lib/settings";
import { getCurrentCustomer } from "@/lib/customer-session";
import { getDb } from "@/lib/db";
import { getWalletBalance } from "@/lib/wallet";
import { formatTaka } from "@/lib/orders";

/**
 * Site header: logo on the left; on the right the wallet balance
 * option is ALWAYS in the same spot. Logged in: the ৳-amount pill
 * (৳0 when the wallet is empty) linking to /transactions, plus the
 * customer's circular profile picture, which links to /account.
 * Logged out: a "ব্যালেন্স" pill linking to /login, next to the
 * লগইন button — a logged-out visitor has no balance to show, so the
 * pill opens the login instead. No Track link anywhere in the
 * header — /track itself still works.
 */
export default async function Header() {
  const settings = await getSettings();
  const customer = await getCurrentCustomer();
  const db = getDb();
  const balance =
    customer && db ? await getWalletBalance(db, customer.id) : 0;
  const initial = customer
    ? customer.name.trim().charAt(0).toUpperCase() || "O"
    : "O";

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
          {customer ? (
            <>
              <Link
                href="/transactions"
                title="ওয়ালেট ব্যালান্স"
                className="flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-2 text-sm font-bold text-orange-300 transition hover:border-orange-500/60 hover:text-white"
              >
                <span aria-hidden="true">👛</span>
                {formatTaka(balance)}
              </Link>
              <Link
                href="/account"
                title="আমার অ্যাকাউন্ট"
                aria-label="আমার অ্যাকাউন্ট"
                className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full ring-2 ring-orange-500/60 transition hover:ring-orange-400"
              >
                {customer.avatarImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={customer.avatarImage}
                    alt={customer.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-400 via-orange-500 to-orange-700 text-lg font-black text-white">
                    {initial}
                  </span>
                )}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                title="ওয়ালেট ব্যালান্স দেখুন"
                className="flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-2 text-sm font-bold whitespace-nowrap text-orange-300 transition hover:border-orange-500/60 hover:text-white"
              >
                <span aria-hidden="true">👛</span>
                ব্যালেন্স
              </Link>
              <Link
                href="/login"
                className="rounded-full bg-orange-500 px-4 py-2 text-sm font-bold whitespace-nowrap text-white shadow-lg shadow-orange-500/25 hover:bg-orange-600"
              >
                লগইন
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
