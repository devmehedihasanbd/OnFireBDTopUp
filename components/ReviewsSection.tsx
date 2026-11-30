/**
 * Customer reviews — same Google-style structure as the reference
 * homepage (G badge, "Excellent", big rating, stars, "| N reviews",
 * carousel of review cards with avatar, name, date and text).
 *
 * Renders NOTHING until real On Fire reviews exist. The reference's
 * review names/texts are never transplanted here, and no review is
 * ever invented — when the owner collects real reviews (a Review
 * model + admin page is still needed), pass them in and the section
 * appears.
 */
export interface Review {
  name: string;
  date: string;
  stars: number;
  text: string;
}

function Stars({ n }: { n: number }) {
  return (
    <span className="text-amber-400" aria-label={`${n} out of 5 stars`}>
      {"★".repeat(n)}
      {"☆".repeat(Math.max(0, 5 - n))}
    </span>
  );
}

export default function ReviewsSection({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) return null;

  const avg =
    reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length;

  return (
    <section className="mx-auto max-w-6xl px-4 pt-8" aria-label="Customer reviews">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-2xl font-black shadow ring-1 ring-slate-200">
            <span className="bg-gradient-to-r from-blue-500 via-red-500 to-amber-500 bg-clip-text text-transparent">
              G
            </span>
          </span>
          <div>
            <h2 className="text-lg font-black text-slate-900">Excellent</h2>
            <p className="flex items-center gap-2 text-sm text-slate-600">
              <span className="text-2xl font-black text-slate-900">
                {avg.toFixed(1)}
              </span>
              <Stars n={Math.round(avg)} />
              <span className="text-slate-400">|</span>
              <span>
                {reviews.length} review{reviews.length > 1 ? "s" : ""}
              </span>
            </p>
          </div>
        </div>
        <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-1">
          {reviews.map((r, i) => (
            <article
              key={`${r.name}-${i}`}
              className="w-72 shrink-0 rounded-2xl border border-slate-200 bg-slate-50 p-4"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-sm font-black text-white">
                  {r.name.charAt(0).toUpperCase()}
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">{r.name}</p>
                  <p className="text-xs text-slate-400">{r.date}</p>
                </div>
              </div>
              <p className="mt-2 text-sm">
                <Stars n={r.stars} />
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                “{r.text}”
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
