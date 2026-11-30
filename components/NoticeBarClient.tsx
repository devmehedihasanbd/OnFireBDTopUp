"use client";

import { useEffect, useState } from "react";

/**
 * Static notice bar (like the reference): a navy bar with a violet
 * "Notice" pill, the admin's notice sentences in white, and a close
 * (✕) button. Dismissing hides it for the browser session
 * (sessionStorage) — it comes back on the next visit, so new notices
 * are never missed.
 *
 * (The reference's CSS does contain a marquee rule for this text, but
 * its own later stylesheet overrides it to `animation: none` — the
 * live reference notice is static, so this one is too.)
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

  return (
    <div className="mx-auto max-w-6xl px-4 pt-3">
      <div className="flex items-center gap-3 bg-[#101c49] px-4 py-2.5">
        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1 text-xs font-black text-white">
          🔔 Notice
        </span>
        <div className="min-w-0 flex-1">
          {items.map((item, i) => (
            <p
              key={i}
              className="truncate text-sm leading-relaxed text-white"
              title={item}
            >
              {item}
            </p>
          ))}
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
