import Link from "next/link";
import type { Pack } from "@/lib/packages";
import { formatTaka, formatStock } from "@/lib/orders";

/** Small diamond glyph (original inline SVG). */
function DiamondGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M7 3h10l3 5-8 13L4 8l3-5Z"
        fill="#7dd3fc"
        stroke="#e0f2fe"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path d="M4 8h16M12 3 9 8l3 13 3-13-3-5Z" stroke="#0369a1" strokeWidth="0.8" />
    </svg>
  );
}

/** Calendar glyph for Weekly/Monthly memberships. */
function CalendarGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="16" rx="2.5" stroke="#fdba74" strokeWidth="1.6" />
      <path d="M3.5 10h17M8 3v4M16 3v4" stroke="#fdba74" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9.5 15.5l1.8 1.8 3.2-3.6" stroke="#fb923c" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Ticket/star glyph for passes and special offers. */
function TicketGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8L12 3Z"
        fill="#fbbf24"
        stroke="#f59e0b"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Heart glyph for FF Like packs (profile likes, not diamonds). */
function HeartGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 20.5S3.5 15.4 3.5 9.6C3.5 6.9 5.6 5 8.1 5c1.7 0 3.1.9 3.9 2.2C12.8 5.9 14.2 5 15.9 5c2.5 0 4.6 1.9 4.6 4.6 0 5.8-8.5 10.9-8.5 10.9Z"
        fill="#fb7185"
        stroke="#f43f5e"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Spark glyph for the AI Premium Pack (AI tools subscription). */
function SparkGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"
        fill="#fde68a"
        stroke="#f59e0b"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <path
        d="M18.5 15l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9.9-2.6Z"
        fill="#fef3c7"
        stroke="#f59e0b"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PackGlyph({ pack }: { pack: Pack }) {
  if (pack.category === "LIKE") {
    return <HeartGlyph className="h-6 w-6" />;
  }
  if (pack.category === "AI") {
    return <SparkGlyph className="h-6 w-6" />;
  }
  if (pack.category === "WEEKLY" || pack.category === "MONTHLY") {
    return <CalendarGlyph className="h-6 w-6" />;
  }
  if (pack.category === "PASS" || pack.category === "OFFER") {
    return <TicketGlyph className="h-6 w-6" />;
  }
  return <DiamondGlyph className="h-6 w-6" />;
}

/** Short line under the pack name — never implies diamonds for
 *  non-diamond packs (FF Like is profile likes, AI is a subscription). */
function packSubtitle(pack: Pack): string {
  if (pack.diamonds) {
    return `${pack.diamonds.toLocaleString("en-IN")} Diamonds`;
  }
  switch (pack.category) {
    case "LIKE":
      return "FF Like · প্রোফাইল লাইক";
    case "AI":
      return "AI টুলস · ৩০ দিনের অ্যাকসেস";
    case "WEEKLY":
      return "Weekly মেম্বারশিপ";
    case "MONTHLY":
      return "Monthly মেম্বারশিপ";
    case "PASS":
      return "Level Up Pass";
    default:
      return "বিশেষ অফার";
  }
}

/** Buy-button label per pack type. */
function ctaLabel(pack: Pack): string {
  if (pack.category === "AI") return "এখনই কিনুন";
  if (pack.category === "WEEKLY" || pack.category === "MONTHLY") {
    return "মেম্বারশিপ নিন";
  }
  return "টপ-আপ করুন";
}

export default function PackCard({ pack }: { pack: Pack }) {
  return (
    <div className="relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-500/50 hover:shadow-md">
      {pack.badge && (
        <span className="absolute right-3 top-3 rounded-full bg-brand-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
          {pack.badge}
        </span>
      )}
      <div className="flex items-center gap-2">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/10 ring-1 ring-brand-500/30">
          <PackGlyph pack={pack} />
        </span>
        <div>
          <h3 className="font-bold leading-tight text-slate-900">{pack.name}</h3>
          <p className="text-xs text-slate-500">{packSubtitle(pack)}</p>
        </div>
      </div>

      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-500">
        {pack.description}
      </p>

      <div className="mt-4 flex items-end justify-between gap-2">
        <div>
          {pack.oldPrice && (
            <p className="text-xs text-slate-400 line-through">
              {formatTaka(pack.oldPrice)}
            </p>
          )}
          <p className="text-xl font-black text-brand-600">{formatTaka(pack.price)}</p>
          {pack.stock <= 0 ? (
            <p className="text-xs font-bold text-red-500">Out of Stock</p>
          ) : (
            (() => {
              const line = formatStock(pack.stock);
              return line ? (
                <p className="text-xs font-bold text-emerald-600">{line}</p>
              ) : null;
            })()
          )}
        </div>
        {pack.stock <= 0 ? (
          <span className="cursor-not-allowed rounded-full bg-slate-200 px-4 py-2 text-sm font-bold text-slate-400">
            স্টক নেই
          </span>
        ) : (
          <Link
            href={`/topup/${pack.slug}`}
            className="rounded-full bg-gradient-to-r from-brand-500 to-brand-700 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:from-brand-600 hover:to-brand-700"
          >
            {ctaLabel(pack)}
          </Link>
        )}
      </div>
    </div>
  );
}
