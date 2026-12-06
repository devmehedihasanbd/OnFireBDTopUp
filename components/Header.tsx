import Link from "next/link";
import FlameMark from "./FlameMark";
import { getSettings } from "@/lib/settings";
import { getCurrentCustomer } from "@/lib/customer-session";
import { getDb } from "@/lib/db";
import { getWalletBalance } from "@/lib/wallet";
import { formatTaka } from "@/lib/orders";

/** Small wallet glyph (inline SVG, purple like the reference). */
function WalletGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="6" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3 10h18" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16.5 15h.01" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Site header (light theme): translucent white bar, On Fire flame
 * logo on the left, nav links (Home / Free Fire Top Up / My Orders /
 * Add Money / Support) in the middle; on the right the wallet
 * balance option is ALWAYS in the same spot.
 * Logged in: a white pill with a purple wallet icon and the ৳ amount
 * (৳0 when empty) linking to /transactions, plus the customer's
 * circular profile picture (emerald fallback with their initial, like
 * the reference), which links to /account. Logged out: a "ব্যালেন্স"
 * pill linking to /login, next to the solid-violet Login and white
 * Register buttons (Register hides on very small screens so the
 * header never overflows) — a logged-out visitor has no balance to
 * show, so the pill opens the login instead. On <sm the store
 * tagline hides and the logo/name shrink so logo + balance pill +
 * Login still fit a 360 px screen. The desktop nav also carries a
 * ট্র্যাক link to /track. No hamburger on mobile — navigation is
 * the bottom nav + quick chips.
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
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/75 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:gap-3">
        <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          {settings.logoImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={settings.logoImage}
              alt={settings.storeName}
              decoding="async"
              className="h-9 w-9 shrink-0 rounded-xl object-cover sm:h-10 sm:w-10"
            />
          ) : (
            <span className="animate-brand-glow flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-brand-500/20 sm:h-10 sm:w-10">
              <FlameMark className="h-6 w-6" />
            </span>
          )}
          <span className="min-w-0 leading-none">
            <span className="font-display block truncate text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
              {settings.storeName}
              <span className="text-brand-500">.</span>
            </span>
            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-500 sm:block">
              {settings.storeTagline}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 text-sm font-medium text-slate-600 md:flex">
          <Link href="/" className="rounded-lg px-3 py-2 hover:bg-slate-100 hover:text-slate-900">
            Home
          </Link>
          <Link href="/#topup" className="rounded-lg px-3 py-2 hover:bg-slate-100 hover:text-slate-900">
            Free Fire Top Up
          </Link>
          <Link href="/orders" className="rounded-lg px-3 py-2 hover:bg-slate-100 hover:text-slate-900">
            My Orders
          </Link>
          <Link href="/track" className="rounded-lg px-3 py-2 hover:bg-slate-100 hover:text-slate-900">
            ট্র্যাক
          </Link>
          <Link href="/add-funds" className="rounded-lg px-3 py-2 hover:bg-slate-100 hover:text-slate-900">
            Add Money
          </Link>
          <a
            href={settings.telegramUrl || "/page/contact-us"}
            {...(settings.telegramUrl
              ? { target: "_blank", rel: "noreferrer" }
              : {})}
            className="rounded-lg px-3 py-2 hover:bg-slate-100 hover:text-slate-900"
          >
            Support
          </a>
        </nav>

        <div className="flex items-center gap-2">
          {customer ? (
            <>
              <Link
                href="/transactions"
                title="ওয়ালেট ব্যালান্স"
                className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-2 text-sm font-bold text-slate-900 shadow-sm transition hover:border-brand-500/50 hover:text-brand-600 sm:px-3"
              >
                <WalletGlyph className="h-5 w-5 text-brand-500" />
                {formatTaka(balance)}
              </Link>
              <Link
                href="/account"
                title="আমার অ্যাকাউন্ট"
                aria-label="আমার অ্যাকাউন্ট"
                className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full ring-2 ring-brand-500/60 transition hover:ring-brand-500"
              >
                {customer.avatarImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={customer.avatarImage}
                    alt={customer.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center bg-emerald-500 text-lg font-black text-white">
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
                className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-2.5 py-2 text-sm font-bold text-slate-900 shadow-sm transition hover:border-brand-500/50 hover:text-brand-600 sm:px-3"
              >
                <WalletGlyph className="h-5 w-5 text-brand-500" />
                ব্যালেন্স
              </Link>
              <Link
                href="/login"
                className="whitespace-nowrap rounded-full bg-brand-500 px-3 py-2 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600 sm:px-4"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="hidden whitespace-nowrap rounded-full border border-brand-500/40 bg-white px-4 py-2 text-sm font-bold text-brand-600 shadow-sm transition hover:border-brand-500 hover:bg-brand-50 sm:inline-block"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
