/**
 * Trust strip — the delivery promise, up front, in one line.
 * Every claim here is already true in the site's copy (delivery
 * ৫–৩০ মিনিট, সর্বোচ্চ ২৪ ঘণ্টা; UID-only, no password ever;
 * Telegram support), so nothing here invents a promise.
 * Shown under the banner/quick chips on home and above the pack
 * selector on category pages.
 */
export default function TrustStrip() {
  return (
    <p className="text-center text-[13px] font-bold leading-relaxed text-slate-600 sm:text-sm">
      ⚡ ৫–৩০ মিনিটে ডেলিভারি (সর্বোচ্চ ২৪ ঘণ্টা) · 🔒 পাসওয়ার্ড লাগবে
      না, শুধু UID · 💬 Telegram সাপোর্ট
    </p>
  );
}
