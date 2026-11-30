"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import FlameMark from "./FlameMark";
import type { BannerSlide } from "@/lib/banners";

/** Auto-advance interval: 30 seconds, like the owner asked. */
const AUTO_ADVANCE_MS = 30_000;
/** Minimum horizontal swipe distance (px) to change slide on mobile. */
const SWIPE_THRESHOLD_PX = 50;

/**
 * Homepage banner slider (e-commerce style). Auto-slides every 30
 * seconds; the user can also move manually with the prev/next arrows,
 * the dot indicators, or a swipe on mobile. Loops back to the first
 * banner after the last one. Slides are admin-managed (/admin/banners);
 * slides without an image use a light lavender design, photo slides
 * keep a dark scrim so the white copy always reads.
 */
export default function BannerSlider({ slides }: { slides: BannerSlide[] }) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const goTo = useCallback(
    (next: number) => {
      setIndex(((next % slides.length) + slides.length) % slides.length);
    },
    [slides.length]
  );
  const goNext = useCallback(() => goTo(index + 1), [goTo, index]);
  const goPrev = useCallback(() => goTo(index - 1), [goTo, index]);

  // Auto-advance every 30s; the timer restarts after any manual move.
  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setTimeout(goNext, AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [index, goNext, slides.length]);

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0]?.clientX - touchStartX.current;
    touchStartX.current = null;
    if (dx === undefined) return;
    if (dx < -SWIPE_THRESHOLD_PX) goNext();
    else if (dx > SWIPE_THRESHOLD_PX) goPrev();
  }

  return (
    <section
      aria-label="ব্যানার"
      className="mx-auto max-w-6xl px-4 pt-4"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="relative h-[260px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm sm:h-[320px] md:h-[360px]">
        {slides.map((slide, i) => {
          const active = i === index;
          const ctaLabel = slide.link === "#topup" ? "প্যাক দেখুন" : "এখনই দেখুন";
          return (
            <div
              key={slide.id}
              aria-hidden={!active}
              className={`absolute inset-0 transition-opacity duration-700 ${
                active ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {slide.image ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={slide.image}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/20"
                    aria-hidden="true"
                  />
                </>
              ) : (
                <div
                  className="pointer-events-none absolute inset-0"
                  aria-hidden="true"
                  style={{
                    background:
                      "radial-gradient(600px 300px at 20% 0%, rgba(108,71,255,0.16), transparent 60%), radial-gradient(500px 260px at 85% 10%, rgba(236,72,153,0.10), transparent 60%), linear-gradient(180deg, #ffffff, #f5f1ff)",
                  }}
                />
              )}
              {/* Slide text keeps clear of the prev/next arrows: the
                  arrows are 40px wide at 12px from each edge, so the
                  text needs 64px of side padding on mobile (it used
                  to run under the arrows and get clipped). */}
              <div className="relative flex h-full flex-col justify-center px-16 py-8 md:px-20">
                <div className="max-w-2xl">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${
                      slide.image
                        ? "border-white/30 bg-white/10 text-white"
                        : "border-brand-500/30 bg-brand-500/10 text-brand-600"
                    }`}
                  >
                    <FlameMark className="h-4 w-4" />
                    Free Fire Diamond Top-Up · বাংলাদেশ
                  </span>
                  <h1
                    className={`mt-4 text-3xl font-black leading-tight md:text-4xl ${
                      slide.image ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {slide.title}
                  </h1>
                  {slide.subtitle && (
                    <p
                      className={`mt-3 text-base leading-relaxed md:text-lg ${
                        slide.image ? "text-slate-200" : "text-slate-600"
                      }`}
                    >
                      {slide.subtitle}
                    </p>
                  )}
                  {slide.link && (
                    <div className="mt-6">
                      {slide.link.startsWith("http") ? (
                        <a
                          href={slide.link}
                          target="_blank"
                          rel="noreferrer"
                          tabIndex={active ? 0 : -1}
                          className="inline-block rounded-full bg-gradient-to-r from-brand-500 to-brand-700 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:from-brand-600 hover:to-brand-700"
                        >
                          {ctaLabel}
                        </a>
                      ) : (
                        <Link
                          href={slide.link}
                          tabIndex={active ? 0 : -1}
                          className="inline-block rounded-full bg-gradient-to-r from-brand-500 to-brand-700 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:from-brand-600 hover:to-brand-700"
                        >
                          {ctaLabel}
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="আগের ব্যানার"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xl font-black text-slate-700 shadow-md transition hover:bg-brand-50 hover:text-brand-600"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="পরের ব্যানার"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xl font-black text-slate-700 shadow-md transition hover:bg-brand-50 hover:text-brand-600"
            >
              ›
            </button>
            <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-2">
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`ব্যানার ${i + 1}`}
                  aria-current={i === index}
                  className={`h-2.5 rounded-full transition-all ${
                    i === index
                      ? "w-7 bg-brand-500"
                      : "w-2.5 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
