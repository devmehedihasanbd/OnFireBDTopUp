import Link from "next/link";
import { getSettings } from "@/lib/settings";

/**
 * Slim notice bar under the header (mirrors the reference site's
 * "service is open 24 hours" notice, in original wording).
 */
export default async function NoticeBar() {
  const settings = await getSettings();
  const supportHref = settings.telegramUrl || "/page/contact-us";
  const external = Boolean(settings.telegramUrl);

  return (
    <div className="border-b border-orange-500/15 bg-orange-500/10">
      <p className="mx-auto max-w-6xl px-4 py-2 text-center text-xs leading-relaxed text-orange-200 sm:text-sm">
        নোটিশ: অর্ডার করা যায় ২৪ ঘণ্টা। কোনো সমস্যা হলে{" "}
        <Link
          href={supportHref}
          {...(external
            ? { target: "_blank", rel: "noreferrer" }
            : {})}
          className="font-bold text-orange-300 underline hover:text-white"
        >
          সাপোর্টে মেসেজ করুন
        </Link>
        ।
      </p>
    </div>
  );
}
