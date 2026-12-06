"use client";

import { useState } from "react";
import Link from "next/link";

/** Headset glyph (inline SVG, purple like the reference). */
function HeadsetGlyph({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
    </svg>
  );
}

/** Telegram plane glyph. */
function TelegramGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M21.9 4.6 18.8 19a1 1 0 0 1-1.6.7L12.7 16l-2.5 2.6a1 1 0 0 1-.7.3h-.1a1 1 0 0 1-.7-.3l.4-2.6L3.4 12a1 1 0 0 1 .6-1.7l16.6-6.4a1 1 0 0 1 1.3.7ZM8.9 14.6l9.5-6.1c.1-.1.2.1.1.2l-7.9 7.2-.3 3-2.4-4.3Z" />
    </svg>
  );
}

/**
 * Floating support button, bottom-right (like the reference): a white
 * circle with a purple headset in a purple ring. Tapping it opens a
 * small "Talk to Support" panel with the Telegram Group option;
 * tapping again (✕) closes it.
 */
export default function SupportFabClient({
  telegramUrl,
  contactHref,
}: {
  telegramUrl: string | null;
  contactHref: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="support-fab fixed right-4 z-40 flex flex-col items-end gap-3 [bottom:calc(6rem+env(safe-area-inset-bottom))]">
      {open && (
        <div className="w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <p className="border-b border-slate-100 px-4 py-3 text-sm font-black text-slate-900">
            Talk to Support
          </p>
          <div className="p-2">
            {telegramUrl ? (
              <a
                href={telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-slate-50"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-white">
                  <TelegramGlyph />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-slate-900">
                    Telegram Group
                  </span>
                  <span className="block truncate text-xs text-slate-500">
                    Join us — offers &amp; support
                  </span>
                </span>
              </a>
            ) : (
              /* Telegram link not set yet — the option stays visible
                 but disabled until the owner adds his link in /admin. */
              <span
                aria-disabled="true"
                className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 opacity-60"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-white">
                  <TelegramGlyph />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-slate-900">
                    Telegram Group
                  </span>
                  <span className="block truncate text-xs text-slate-500">
                    শীঘ্রই আসছে
                  </span>
                </span>
              </span>
            )}
            <Link
              href={contactHref}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-slate-50"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white">
                <HeadsetGlyph className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-slate-900">
                  Contact Support
                </span>
                <span className="block truncate text-xs text-slate-500">
                  Message us — offers &amp; support
                </span>
              </span>
            </Link>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "সাপোর্ট বন্ধ করুন" : "সাপোর্টে যোগাযোগ করুন"}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-brand-500 shadow-xl ring-2 ring-brand-500/60 transition hover:bg-brand-50"
      >
        {open ? (
          <span aria-hidden="true" className="text-2xl font-black leading-none">
            ✕
          </span>
        ) : (
          <HeadsetGlyph className="h-7 w-7" />
        )}
      </button>
    </div>
  );
}
