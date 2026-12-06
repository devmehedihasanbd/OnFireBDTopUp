/**
 * Top-up page loading state — mirrors the category/per-pack page
 * shape: hero card, pack-grid shimmer, order-form skeleton.
 */
export default function TopupLoading() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-3xl px-4 py-8">
      {/* Hero card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="aspect-[16/7] w-full animate-pulse bg-slate-200" />
        <div className="space-y-2 p-5">
          <div className="h-6 w-1/2 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
        </div>
      </div>
      {/* Pack-grid shimmer */}
      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-xl bg-slate-200"
          />
        ))}
      </div>
      {/* Order-form skeleton */}
      <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="h-5 w-2/5 animate-pulse rounded bg-slate-200" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-slate-200" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-slate-200" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-slate-200" />
        <div className="h-12 w-40 animate-pulse rounded-full bg-slate-200" />
      </div>
    </div>
  );
}
