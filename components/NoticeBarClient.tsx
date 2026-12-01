"use client";

import { useEffect, useState } from "react";

/**
 * Notice bar — a RIGHT-TO-LEFT scrolling ticker (the owner's
 * instruction from 2026-11-30, confirmed 2026-12-01): a navy bar
 * with a violet "Notice" pill, the admin's notice sentences in
 * white sliding one after another and looping from the start, and a
 * close (✕) button. Dismissing hides it for the browser session
 * (sessionStorage) — it comes back on the next visit, so new
 * notices are never missed. Hovering pauses the scroll.
 */
export default function NoticeBarClient({ items }: { items: string[] }) {
  const [dismissed, setDismissed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem("onfire-notice-dismissed") === "1");
    } catch {
      setDismissed(false);
    }
    setReady(true);
  }, []);

  function dismiss() {
    try {
      sessionStorage.setItem("onfire-notice-dismissed", "1");
    } catch {
      /* storage unavailable — hiding for this page view only */
    }
    setDismissed(true);
  }

  if (!ready || dismissed || items.length === 0) return null;

  const text = items.join("  ✦  ");
  // Slower for longer text so it stays readable (~22 chars/sec).
  const duration = Math.max(18, Math.round(text.length / 22));

  return (
    <div className="mx-auto max-w-6xl px-4 pt-3">
      <div className="flex items-center gap-3 bg-[#101c49] px-4 py-2.5">
        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1 text-xs font-black text-white">
          🔔 Notice
        </span>
        <div className="min-w-0 flex-1 overflow-hidden">
          <div
            className="animate-notice-marquee flex w-max whitespace-nowrap hover:[animation-play-state:paused]"
            style={{ animationDuration: `${duration}s` }}
          >
            <span className="pr-8 text-sm leading-relaxed text-white">
              {text}
            </span>
            <span
              aria-hidden="true"
              className="pr-8 text-sm leading-relaxed text-white"
            >
              {text}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="নোটিশ বন্ধ করুন"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg font-bold leading-none text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
