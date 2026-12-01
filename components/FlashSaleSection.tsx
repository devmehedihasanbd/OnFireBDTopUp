"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Pack } from "@/lib/packages";
import { BEST_DEAL_IMAGE } from "@/lib/images/best-deal";
import { formatTaka } from "@/lib/orders";

/**
 * FLASH SALE — same shape as the reference homepage (flame icon,
 * "FLASH SALE" + HOT badge, live countdown, horizontal card slider
 * with % off tags, sale price + struck-through old price, Buy now).
 *
 * Driven by REAL data only: packs with oldPrice set + the
 * flash_sale_ends_at setting. Renders NOTHING when no sale is
 * configured, or once the end time has passed. There is NO "Sold %"
 * bar — On Fire has no sold-count data, and it is never invented.
 */

function discountPct(pack: Pack): number {
  if (!pack.oldPrice || pack.oldPrice <= pack.price) return 0;
  return Math.round((1 - pack.price / pack.oldPrice) * 100);
}

function split(ms: number): { d: number; h: number; m: number; s: number } {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  };
}

function TimeBox({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex min-w-11 flex-col items-center rounded-lg bg-slate-900 px-1.5 py-1.5">
      <span className="text-sm font-black leading-none text-white">
        {String(value).padStart(2, "0")}
      </span>
      <small className="mt-0.5 text-[9px] font-semibold leading-none text-slate-400">
        {label}
      </small>
    </div>
  );
}

export default function FlashSaleSection({
  packs,
  endsAt,
}: {
  packs: Pack[];
  endsAt: string;
}) {
  const endMs = new Date(endsAt).getTime();
  const [left, setLeft] = useState(() =>
    Number.isNaN(endMs) ? null : split(endMs - Date.now())
  );
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (Number.isNaN(endMs)) return;
    const tick = () => setLeft(split(endMs - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endMs]);

  // No sale configured, no discounted packs, or the sale has ended.
  if (packs.length === 0 || !endsAt || Number.isNaN(endMs)) return null;
  const over =
    left !== null &&
    left.d === 0 &&
    left.h === 0 &&
    left.m === 0 &&
    left.s === 0;
  if (over) return null;

  const scrollBy = (dir: 1 | -1) => {
    trackRef.current?.scrollBy({ left: dir * 280, behavior: "smooth" });
  };

  return (
    <section className="mx-auto max-w-6xl px-4 pt-6" aria-label="Flash sale">
      <div className="rounded-2xl border border-brand-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-lg text-white">
              🔥
            </span>
            <div>
              <h2 className="flex items-center gap-2 font-title text-lg font-normal tracking-wide text-slate-900">
                FLASH SALE
                <span className="rounded-full bg-red-500 px-2 py-0.5 font-sans text-[10px] font-black tracking-wider text-white">
                  HOT
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Special discounts for a limited time!
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-xs font-bold text-slate-500">
              Ends in:
            </span>
            <TimeBox value={left?.d ?? 0} label="Days" />
            <span className="font-black text-slate-400">:</span>
            <TimeBox value={left?.h ?? 0} label="Hours" />
            <span className="font-black text-slate-400">:</span>
            <TimeBox value={left?.m ?? 0} label="Mins" />
            <span className="font-black text-slate-400">:</span>
            <TimeBox value={left?.s ?? 0} label="Secs" />
          </div>
        </div>

        <div className="relative mt-4">
          <button
            type="button"
            aria-label="Previous offers"
            onClick={() => scrollBy(-1)}
            className="absolute -left-2 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow sm:flex"
          >
            ❮
          </button>
          <div
            ref={trackRef}
            className="no-scrollbar flex gap-3 overflow-x-auto scroll-smooth px-0.5 py-0.5"
          >
            {packs.map((pack) => (
              <div
                key={pack.slug}
                className="relative w-44 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:w-52"
              >
                <span className="absolute left-2 top-2 z-10 rounded-full bg-red-500 px-2 py-0.5 text-xs font-black text-white">
                  -{discountPct(pack)}%
                </span>
                <Link
                  href={
                    pack.category === "DIAMOND"
                      ? `/topup/best-deals?package=${pack.slug}`
                      : `/topup/${pack.slug}`
                  }
                  className="block"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
                    <Image
                      src={BEST_DEAL_IMAGE}
                      alt={pack.name}
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="208px"
                    />
                  </div>
                  <div className="p-3">
                    <h3 className="truncate text-sm font-bold text-slate-900">
                      {pack.name}
                    </h3>
                    <p className="mt-1">
                      <span className="text-base font-black text-brand-600">
                        {formatTaka(pack.price)}
                      </span>{" "}
                      {pack.oldPrice && (
                        <del className="text-xs text-slate-400">
                          {formatTaka(pack.oldPrice)}
                        </del>
                      )}
                    </p>
                    <span className="mt-2 flex items-center justify-center gap-1 rounded-full bg-brand-500 py-2 text-xs font-black text-white">
                      ⚡ Buy now
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
          <button
            type="button"
            aria-label="Next offers"
            onClick={() => scrollBy(1)}
            className="absolute -right-2 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow sm:flex"
          >
            ❯
          </button>
        </div>
      </div>
    </section>
  );
}
