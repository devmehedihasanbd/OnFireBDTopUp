import Link from "next/link";
import { getSettings } from "@/lib/settings";

/**
 * Floating support button, bottom-right (mirrors the reference site's
 * bottom-right support button). Links to Telegram when configured,
 * otherwise to the contact page.
 */
export default async function SupportFab() {
  const settings = await getSettings();
  const href = settings.telegramUrl || "/page/contact-us";
  const external = Boolean(settings.telegramUrl);

  return (
    <Link
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      aria-label="সাপোর্টে যোগাযোগ করুন"
      className="fixed bottom-20 right-4 z-40 flex items-center gap-2 rounded-full bg-orange-500 px-4 py-3 text-sm font-bold text-white shadow-xl shadow-orange-500/40 transition hover:bg-orange-600 md:bottom-6"
    >
      <span aria-hidden="true" className="text-base leading-none">
        💬
      </span>
      সাপোর্ট
    </Link>
  );
}
