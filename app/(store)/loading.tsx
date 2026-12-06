/**
 * Storefront loading state — shown while a store page's server
 * components load, instead of a blank white page. Skeletons mirror
 * the homepage shape: banner block, pack-grid shimmer, order rows.
 */
export default function StoreLoading() {
  return (
    <div aria-hidden="true">
      {/* Banner block */}
      <div className="mx-auto max-w-6xl px-4 pt-4">
        <div className="aspect-[2010/782] w-full animate-pulse rounded-xl bg-slate-200" />
      </div>
      {/* Quick chips */}
      <div className="mx-auto max-w-6xl px-4 pt-4">
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-[42px] animate-pulse rounded-[14px] bg-slate-200"
            />
          ))}
        </div>
      </div>
      {/* Pack-grid shimmer */}
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <div className="mx-auto h-6 w-32 animate-pulse rounded-full bg-slate-200" />
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="aspect-square animate-pulse rounded-2xl bg-slate-200"
            />
          ))}
        </div>
      </div>
      {/* Order-list rows */}
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0">
              <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-slate-200" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-3 w-2/5 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-3/5 animate-pulse rounded bg-slate-200" />
              </div>
              <div className="h-6 w-16 shrink-0 animate-pulse rounded-full bg-slate-200" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
