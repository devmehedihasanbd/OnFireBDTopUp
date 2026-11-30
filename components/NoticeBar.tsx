import { getSettings } from "@/lib/settings";

/**
 * Notice bar under the header — a TV-news style ticker that slides
 * all the time. The admin sets the sentences in /admin/settings
 * (one per line); they slide one after another in order, and when the
 * last one finishes it loops back to the first. The track holds two
 * copies of the list so the loop is seamless.
 */
export default async function NoticeBar() {
  const settings = await getSettings();
  const items = settings.noticeItems;
  // Slide speed scales with content so long lists don't rush past:
  // roughly 6 characters per second, minimum 18s per loop.
  const totalChars = items.reduce((n, item) => n + item.length, 0);
  const duration = Math.max(18, Math.round(totalChars / 6));
  const sequence = [...items, ...items];

  return (
    <div className="overflow-hidden border-b border-orange-500/15 bg-orange-500/10">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2">
        <span className="shrink-0 rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wide text-white">
          নোটিশ
        </span>
        <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
          <div
            className="animate-notice-ticker flex w-max items-center whitespace-nowrap"
            style={{ animationDuration: `${duration}s` }}
          >
            {sequence.map((item, i) => (
              <span
                key={i}
                className="flex items-center text-xs text-orange-200 sm:text-sm"
              >
                <span className="px-3">{item}</span>
                <span aria-hidden="true" className="text-orange-500">
                  🔥
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
