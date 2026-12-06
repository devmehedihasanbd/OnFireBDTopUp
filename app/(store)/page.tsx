import Link from "next/link";
import Image from "next/image";
import BannerSlider from "@/components/BannerSlider";
import TrustStrip from "@/components/TrustStrip";
import FlashSaleSection from "@/components/FlashSaleSection";
import ReviewsSection from "@/components/ReviewsSection";
import { getBannerSlides } from "@/lib/banners";
import {
  getActivePackages,
  flashSalePacks,
} from "@/lib/packages";
import { getDb } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { formatTaka, formatRelativeTime, ORDER_STATUS_LABELS } from "@/lib/orders";

import { UID_TOP_UP_IMAGE } from "@/lib/images/uid-top-up";
import { LEVEL_UP_PASS_IMAGE } from "@/lib/images/level-up-pass";
import { WEEKLY_MONTHLY_IMAGE } from "@/lib/images/weekly-monthly";
import { WEEKLY_LITE_IMAGE } from "@/lib/images/weekly-lite";
import { FF_LIKE_IMAGE } from "@/lib/images/ff-like";
import { FIRST_TIME_OFFER_IMAGE } from "@/lib/images/first-time-offer";
import { BEST_DEAL_IMAGE } from "@/lib/images/best-deal";

/* ------------------------------------------------------------------ */
/*  Homepage — banner slider → quick chips → FLASH SALE → OFFER        */
/*  (photo cards) → Free Fire (photo tiles) → Latest Orders (real      */
/*  orders only) → Reviews (hidden until real reviews exist) →        */
/*  Contact & Support. No pack grid on the homepage — packs live on    */
/*  the category pages.                                                */
/* ------------------------------------------------------------------ */

const OFFER_CARDS: { href: string; image: string; label: string }[] = [
  {
    href: "/topup/first-time-offer",
    image: FIRST_TIME_OFFER_IMAGE,
    label: "First Time Offer",
  },
  {
    href: "/topup/ai-premium-pack",
    image: "/images/offers/ai-premium-placeholder.svg",
    label: "AI Premium Pack",
  },
  {
    href: "/topup/best-deals",
    image: BEST_DEAL_IMAGE,
    label: "Best Deals",
  },
];

const FREE_FIRE_TILES: { href: string; image: string; label: string }[] = [
  {
    href: "/topup/uid-top-up",
    image: UID_TOP_UP_IMAGE,
    label: "UID TOP UP",
  },
  {
    href: "/topup/level-up-pass",
    image: LEVEL_UP_PASS_IMAGE,
    label: "Level Up Pass",
  },
  {
    href: "/topup/weekly-monthly",
    image: WEEKLY_MONTHLY_IMAGE,
    label: "Weekly & Monthly",
  },
  {
    href: "/topup/weekly-lite",
    image: WEEKLY_LITE_IMAGE,
    label: "Weekly Lite",
  },
  {
    href: "/topup/ff-like",
    image: FF_LIKE_IMAGE,
    label: "FF Like",
  },
];

/** Soft avatar background colours, rotated per row (reference style). */
const AVATAR_COLORS = [
  "bg-violet-100 text-violet-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
];

function SectionHeading({ children }: { children: string }) {
  return (
    <h2 className="text-center font-title text-xl font-normal tracking-wide text-slate-900 sm:text-2xl">
      {children}
    </h2>
  );
}

export default async function HomePage() {
  const [packs, settings] = await Promise.all([
    getActivePackages(),
    getSettings(),
  ]);

  const salePacks = flashSalePacks(packs);

  // Recent COMPLETED + PROCESSING orders — real data from the
  // database, with the customer's real name/avatar when the order
  // has an account. Nothing is shown until real orders exist
  // (no invented activity).
  const db = getDb();
  const slides = await getBannerSlides(db);
  let recentOrders: {
    orderNumber: string;
    packageName: string;
    price: number;
    createdAt: Date;
    status: string;
    customerName: string | null;
    customerAvatar: string | null;
  }[] = [];
  if (db) {
    try {
      const rows = await db.topUpOrder.findMany({
        where: { status: { in: ["COMPLETED", "PENDING"] } },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          orderNumber: true,
          packageName: true,
          price: true,
          createdAt: true,
          status: true,
          customer: { select: { name: true, avatarImage: true } },
        },
      });
      recentOrders = rows.map((r) => ({
        orderNumber: r.orderNumber,
        packageName: r.packageName,
        price: r.price,
        createdAt: r.createdAt,
        status: r.status,
        customerName: r.customer?.name ?? null,
        customerAvatar: r.customer?.avatarImage ?? null,
      }));
    } catch {
      recentOrders = [];
    }
  }

  const telegramHref = settings.telegramUrl;
  const telegramExternal = Boolean(settings.telegramUrl);

  return (
    <div>
      {/* ---------- Banner slider (admin-managed, /admin/banners) ---------- */}
      <BannerSlider slides={slides} />

      {/* ---------- Quick chips — reference-exact (chortopup .es-chip):
          grid 3 cols, 6px gap; chip: 7px gap, 6px/8px/6px/6px padding,
          14px radius; icon 26px circle; bold 12.5px / small 10px,
          line-height 1.1. Desktop: icon 30px, bold 14.5px, gap 9px.
          The old 40px icon + 16px text cramped the labels (Telegram
          clipped) — that is what the user flagged. The label span is
          min-w-0 + break-words so it wraps inside the ~105 px chip
          at 360 px instead of overflowing; the grid stretches all
          three chips to equal height. ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-4">
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {telegramExternal ? (
            <a
              href={telegramHref}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-[7px] rounded-[14px] bg-[#229ed9] py-1.5 pl-1.5 pr-2 text-white shadow-[0_6px_14px_-8px_rgba(15,23,42,0.45)] transition hover:-translate-y-0.5 sm:gap-[9px] sm:py-1.5 sm:pl-1.5 sm:pr-4"
            >
              <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-white text-[#229ed9] sm:h-[30px] sm:w-[30px]">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-[14px] w-[14px] sm:h-[15px] sm:w-[15px]">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                </svg>
              </span>
              <span className="min-w-0 text-left leading-[1.1]">
                <small className="block text-[10px] font-semibold text-white/85">
                  Support
                </small>
                <span className="block break-words text-[12.5px] font-extrabold sm:text-[14.5px]">Telegram</span>
              </span>
            </a>
          ) : (
            /* Telegram link not set yet — the option stays visible but
               links nowhere until the owner adds his link in /admin.
               Labels stay exactly "Support / Telegram" like the
               reference; only the link is empty (dimmed). */
            <span
              aria-disabled="true"
              className="flex cursor-not-allowed items-center gap-[7px] rounded-[14px] bg-[#229ed9] py-1.5 pl-1.5 pr-2 text-white opacity-60 shadow-[0_6px_14px_-8px_rgba(15,23,42,0.45)] sm:gap-[9px] sm:py-1.5 sm:pl-1.5 sm:pr-4"
            >
              <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-white text-[#229ed9] sm:h-[30px] sm:w-[30px]">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-[14px] w-[14px] sm:h-[15px] sm:w-[15px]">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                </svg>
              </span>
              <span className="min-w-0 text-left leading-[1.1]">
                <small className="block text-[10px] font-semibold text-white/85">
                  Support
                </small>
                <span className="block break-words text-[12.5px] font-extrabold sm:text-[14.5px]">Telegram</span>
              </span>
            </span>
          )}
          <Link
            href="/add-funds"
            className="flex items-center gap-[7px] rounded-[14px] bg-gradient-to-br from-[#8b5cf6] to-[#ec4899] py-1.5 pl-1.5 pr-2 text-white shadow-[0_6px_14px_-8px_rgba(15,23,42,0.45)] transition hover:-translate-y-0.5 sm:gap-[9px] sm:py-1.5 sm:pl-1.5 sm:pr-4"
          >
            <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-white text-[13px] font-black text-[#8b5cf6] sm:h-[30px] sm:w-[30px] sm:text-[15px]">
              +
            </span>
            <span className="min-w-0 text-left leading-[1.1]">
              <small className="block text-[10px] font-semibold text-white/85">
                Wallet
              </small>
              <span className="block break-words text-[12.5px] font-extrabold sm:text-[14.5px]">Add Money</span>
            </span>
          </Link>
          <Link
            href="/orders"
            className="flex items-center gap-[7px] rounded-[14px] bg-[#25b865] py-1.5 pl-1.5 pr-2 text-white shadow-[0_6px_14px_-8px_rgba(15,23,42,0.45)] transition hover:-translate-y-0.5 sm:gap-[9px] sm:py-1.5 sm:pl-1.5 sm:pr-4"
          >
            <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-white text-[#25b865] sm:h-[30px] sm:w-[30px]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-[15px] w-[15px] sm:h-[17px] sm:w-[17px]">
                <path d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z" />
              </svg>
            </span>
            <span className="min-w-0 text-left leading-[1.1]">
              <small className="block text-[10px] font-semibold text-white/85">
                My
              </small>
              <span className="block break-words text-[12.5px] font-extrabold sm:text-[14.5px]">Orders</span>
            </span>
          </Link>
        </div>
      </section>

      {/* ---------- Trust strip: delivery promise, up front ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-4">
        <TrustStrip />
      </section>

      {/* ---------- FLASH SALE (hidden when no sale is configured) ---------- */}
      <FlashSaleSection packs={salePacks} endsAt={settings.flashSaleEndsAt} />

      {/* ---------- OFFER (photo cards) ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-8" id="topup">
        <SectionHeading>OFFER</SectionHeading>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {OFFER_CARDS.map((card) => (
            <Link key={card.href} href={card.href} className="group block">
              <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition group-hover:border-brand-300">
                <Image
                  src={card.image}
                  alt={card.label}
                  fill
                  unoptimized
                  loading="lazy"
                  className="object-cover"
                  sizes="(max-width: 640px) 33vw, 320px"
                />
              </div>
              <p className="mt-2 text-center text-xs font-bold text-slate-900 sm:text-sm">
                {card.label}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Free Fire (photo tiles) ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-8">
        <SectionHeading>Free Fire</SectionHeading>
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {FREE_FIRE_TILES.map((tile) => (
            <Link key={tile.href} href={tile.href} className="group block">
              <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition group-hover:border-brand-300">
                <Image
                  src={tile.image}
                  alt={tile.label}
                  fill
                  unoptimized
                  loading="lazy"
                  className="object-cover"
                  sizes="(max-width: 640px) 33vw, 200px"
                />
              </div>
              <p className="mt-2 text-center text-xs font-bold text-slate-900 sm:text-sm">
                {tile.label}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Latest Orders — real completed + processing orders ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-8">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h2 className="flex items-center gap-2 text-base font-black text-slate-900">
              <span className="text-lg">🛍</span>
              Latest Orders
            </h2>
            <span className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-600">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                Live
              </span>
              {recentOrders.length > 0 && (
                <span className="hidden text-xs text-slate-400 sm:block">
                  সর্বশেষ {recentOrders.length}টি অর্ডার
                </span>
              )}
            </span>
          </div>
          {recentOrders.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500">
              এখনো কোনো অর্ডার নেই — প্রথম অর্ডারটি করলেই এখানে দেখা যাবে।
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentOrders.map((o, i) => {
                const name = o.customerName ?? "অতিথি";
                return (
                  <li key={o.orderNumber} className="flex items-center gap-3 px-4 py-3">
                    {o.customerAvatar ? (
                      <img
                        src={o.customerAvatar}
                        alt={name}
                        loading="lazy"
                        decoding="async"
                        className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
                      />
                    ) : (
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-black ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}
                      >
                        {name.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-bold text-slate-900">
                          {name}
                        </span>
                        <span className="shrink-0 text-[11px] text-slate-400">
                          {formatRelativeTime(o.createdAt)}
                        </span>
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {o.packageName} ·{" "}
                        <span className="font-bold text-slate-700">
                          {formatTaka(o.price)}
                        </span>
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        o.status === "COMPLETED"
                          ? "bg-emerald-500/10 text-emerald-600"
                          : "bg-amber-500/10 text-amber-600"
                      }`}
                    >
                      {ORDER_STATUS_LABELS[o.status] ?? o.status}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="border-t border-slate-100 px-4 py-3 text-center">
            <Link
              href="/track"
              className="text-sm font-bold text-brand-600 hover:underline"
            >
              নিজের অর্ডার ট্র্যাক করুন →
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Reviews — hidden until real On Fire reviews exist ---------- */}
      <ReviewsSection reviews={[]} />

      {/* ---------- Contact & Support lives in the Footer (like the
        reference) — see components/Footer.tsx ---------- */}
    </div>
  );
}
