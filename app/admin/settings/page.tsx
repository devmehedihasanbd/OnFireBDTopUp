import { getSettings } from "@/lib/settings";
import { saveSettings } from "@/lib/admin-actions";

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <div>
      <h1 className="text-2xl font-black text-white">Settings</h1>
      <p className="mt-1 text-sm text-stone-400">
        স্টোরের নাম, লোগো, যোগাযোগের তথ্য — সবকিছু এখান থেকে বদলানো যায়।
      </p>

      <form
        action={saveSettings}
        className="mt-6 space-y-4 rounded-2xl border border-white/10 bg-stone-900/60 p-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-stone-400">স্টোরের নাম (প্রধান নাম)</span>
            <input
              name="store_name"
              defaultValue={settings.storeName}
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">ট্যাগলাইন (ছোট নাম)</span>
            <input
              name="store_tagline"
              defaultValue={settings.storeTagline}
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">ডোমেইন</span>
            <input
              name="domain"
              defaultValue={settings.domain}
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 font-mono text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">ফোন</span>
            <input
              name="contact_phone"
              defaultValue={settings.contactPhone}
              placeholder="01XXXXXXXXX"
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">ইমেইল</span>
            <input
              name="contact_email"
              defaultValue={settings.contactEmail}
              placeholder="hello@onfirebdtopup.com"
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">Telegram লিংক</span>
            <input
              name="telegram_url"
              defaultValue={settings.telegramUrl}
              placeholder="https://t.me/..."
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">Facebook পেজ লিংক</span>
            <input
              name="facebook_url"
              defaultValue={settings.facebookUrl}
              placeholder="https://facebook.com/..."
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
        </div>

        <label className="block text-sm">
          <span className="text-stone-400">লোগো (ছবির URL বা data-URL)</span>
          <input
            name="logo_image"
            defaultValue={settings.logoImage}
            placeholder="খালি রাখলে আগুনের চিহ্ন দেখাবে"
            className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
          />
        </label>

        <fieldset className="rounded-xl border border-white/10 bg-stone-950/60 p-4">
          <legend className="px-2 text-sm font-bold text-white">
            হোমপেজ ব্যানার
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm sm:col-span-2">
              <span className="text-stone-400">ব্যানার ছবি (URL বা data-URL)</span>
              <input
                name="hero_banner_image"
                defaultValue={settings.heroBannerImage}
                placeholder="খালি রাখলে আগুন-থিমের নিজস্ব ডিজাইন দেখাবে"
                className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
              />
            </label>
            <label className="block text-sm">
              <span className="text-stone-400">ব্যানার শিরোনাম</span>
              <input
                name="hero_banner_title"
                defaultValue={settings.heroBannerTitle}
                className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
              />
            </label>
            <label className="block text-sm">
              <span className="text-stone-400">ব্যানার সংক্ষিপ্ত লেখা</span>
              <input
                name="hero_banner_subtitle"
                defaultValue={settings.heroBannerSubtitle}
                className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
              />
            </label>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-stone-400">
            খালি রাখলে আগুন-থিমের নিজস্ব ডিজাইন দেখাবে; ছবির URL বা data-URL
            দিলে সেই ছবি ব্যানার হিসেবে দেখাবে।
          </p>
        </fieldset>

        <label className="block text-sm">
          <span className="text-stone-400">ফুটারে স্টোর সম্পর্কে</span>
          <textarea
            name="footer_about"
            rows={3}
            defaultValue={settings.footerAbout}
            className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
          />
        </label>

        <button
          type="submit"
          className="rounded-full bg-orange-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
        >
          সংরক্ষণ করুন
        </button>
      </form>

      <div className="mt-6 rounded-2xl border border-white/10 bg-stone-900/60 p-5 text-sm leading-relaxed text-stone-400">
        <p className="font-bold text-white">অ্যাডমিন পাসওয়ার্ড</p>
        <p className="mt-1">
          অ্যাডমিন পাসওয়ার্ড সার্ভারের <code className="font-mono text-orange-300">ADMIN_PASSWORD</code>{" "}
          এনভায়রনমেন্ট ভেরিয়েবল থেকে যাচাই করা হয় — এটি ডাটাবেসে সংরক্ষণ করা
          হয় না। পাসওয়ার্ড বদলাতে হলে হোস্টিংয়ের env সেটিংসে বদলাতে হবে।
        </p>
      </div>
    </div>
  );
}
