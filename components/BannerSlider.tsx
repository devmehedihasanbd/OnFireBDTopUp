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
 * Homepage banner slider — exactly the reference slider's shape:
 * aspect-ratio 2010/782 (≈2.57:1), 12px corners, no border.
 * The old 2:1 mobile aspect + 180px min-height made the banner
 * ~30% too tall on phones. Auto-slides every 30 seconds; the user
 * can also move manually with the prev/next arrows, the dot
 * indicators, or a swipe on mobile. Loops back to the first
 * banner after the last one.
 *
 * Photo slides show ONLY the image (no text overlay, no dark scrim)
 * — the banner artwork already carries its own copy. A slide with a
 * link is clickable as a whole. Slides are admin-managed
 * (/admin/banners); a slide without an image falls back to a
 * light text-card design.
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
      className="group mx-auto max-w-6xl px-4 pt-4"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="relative aspect-[2010/782] overflow-hidden rounded-xl bg-[#e9edf5] shadow-sm">
        {slides.map((slide, i) => {
          const active = i === index;
          const ctaLabel = slide.link === "#topup" ? "প্যাক দেখুন" : "এখনই দেখুন";
          const slideBody = slide.image ? (
            /* Photo banner — the image alone, edge to edge.
               First slide is above the fold (fetch it eagerly);
               later slides lazy-load. Images stay embedded
               data-URIs until they can be served as files (see
               report) — the loading attrs still help the browser
               schedule them. */
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={slide.image}
              alt={slide.title}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              {...(i === 0 ? { fetchPriority: "high" } : {})}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            /* Text-card fallback (admin slide without an image). */
            <>
              <div
                className="pointer-events-none absolute inset-0"
                aria-hidden="true"
                style={{
                  background:
                    "radial-gradient(600px 300px at 20% 0%, rgba(108,71,255,0.16), transparent 60%), radial-gradient(500px 260px at 85% 10%, rgba(236,72,153,0.10), transparent 60%), linear-gradient(180deg, #ffffff, #f5f1ff)",
                }}
              />
              <div className="relative flex h-full flex-col justify-center px-12 py-4 md:px-20">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-bold text-brand-600">
                    <FlameMark className="h-4 w-4" />
                    Free Fire Diamond Top-Up · বাংলাদেশ
                  </span>
                  <h1 className="mt-3 text-2xl font-black leading-tight text-slate-900 md:text-4xl">
                    {slide.title}
                  </h1>
                  {slide.subtitle && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 md:text-lg">
                      {slide.subtitle}
                    </p>
                  )}
                  {slide.link && (
                    <div className="mt-4">
                      {slide.link.startsWith("http") ? (
                        <a
                          href={slide.link}
                          target="_blank"
                          rel="noreferrer"
                          tabIndex={active ? 0 : -1}
                          className="inline-block rounded-full bg-gradient-to-r from-brand-500 to-brand-700 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:from-brand-600 hover:to-brand-700"
                        >
                          {ctaLabel}
                        </a>
                      ) : (
                        <Link
                          href={slide.link}
                          tabIndex={active ? 0 : -1}
                          className="inline-block rounded-full bg-gradient-to-r from-brand-500 to-brand-700 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:from-brand-600 hover:to-brand-700"
                        >
                          {ctaLabel}
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </>
          );
          return (
            <div
              key={slide.id}
              aria-hidden={!active}
              className={`absolute inset-0 transition-opacity duration-700 ${
                active ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {slide.link ? (
                slide.link.startsWith("http") ? (
                  <a
                    href={slide.link}
                    target="_blank"
                    rel="noreferrer"
                    tabIndex={active ? 0 : -1}
                    aria-label={slide.title}
                    className="absolute inset-0 block"
                  >
                    {slideBody}
                  </a>
                ) : (
                  <Link
                    href={slide.link}
                    tabIndex={active ? 0 : -1}
                    aria-label={slide.title}
                    className="absolute inset-0 block"
                  >
                    {slideBody}
                  </Link>
                )
              ) : (
                slideBody
              )}
            </div>
          );
        })}

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="আগের ব্যানার"
              className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-xl font-black text-slate-700 shadow-md transition hover:bg-brand-50 hover:text-brand-600 [@media(hover:hover)]:opacity-0 [@media(hover:none)]:hidden group-hover:opacity-100"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="পরের ব্যানার"
              className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-xl font-black text-slate-700 shadow-md transition hover:bg-brand-50 hover:text-brand-600 [@media(hover:hover)]:opacity-0 [@media(hover:none)]:hidden group-hover:opacity-100"
            >
              ›
            </button>
            <div className="absolute inset-x-0 bottom-3 z-10 flex items-center justify-center gap-1">
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`ব্যানার ${i + 1}`}
                  aria-current={i === index}
                  className="flex h-6 w-6 items-center justify-center"
                >
                  <span
                    className={`block h-2.5 rounded-full transition-all ${
                      i === index
                        ? "w-[22px] bg-brand-500"
                        : "w-2.5 bg-slate-300 hover:bg-slate-400"
                    }`}
                  />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
