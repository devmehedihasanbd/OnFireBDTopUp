"use client";

import Link from "next/link";
import FlameMark from "@/components/FlameMark";

/* Route-segment error boundary (Next.js 16). Renders inside the root
 * layout, so the storefront chrome (header / bottom nav) stays visible.
 * `error` is accepted per the Next.js error-component contract but its
 * internals are never shown to the buyer. */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <FlameMark className="mx-auto h-14 w-14" />
      <h1 className="mt-4 text-3xl font-black text-slate-900">
        কিছু ভুল হয়েছে
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">
        দুঃখিত, পাতাটি লোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন — অথবা হোমে
        ফিরে প্যাক দেখুন।
      </p>
      {error?.digest ? (
        <p className="mt-3 text-xs text-slate-400">
          রেফারেন্স: {error.digest}
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white hover:bg-brand-600"
        >
          আবার চেষ্টা করুন
        </button>
        <Link
          href="/"
          className="rounded-full border border-slate-300 bg-slate-50 px-6 py-3 text-sm font-bold text-slate-900 hover:bg-slate-100"
        >
          হোমে ফিরুন
        </Link>
      </div>
    </div>
  );
}
