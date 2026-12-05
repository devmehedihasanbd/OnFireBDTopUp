import { getSettings } from "@/lib/settings";
import { saveSettings } from "@/lib/admin-actions";
import AdminForm from "@/components/AdminForm";

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <div>
      <h1 className="text-2xl font-black text-slate-900">Settings</h1>
      <p className="mt-1 text-sm text-slate-500">
        স্টোরের নাম, লোগো, যোগাযোগের তথ্য — সবকিছু এখান থেকে বদলানো যায়।
      </p>

      <AdminForm
        action={saveSettings}
        className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-slate-500">স্টোরের নাম (প্রধান নাম)</span>
            <input
              name="store_name"
              defaultValue={settings.storeName}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">ট্যাগলাইন (ছোট নাম)</span>
            <input
              name="store_tagline"
              defaultValue={settings.storeTagline}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">ডোমেইন</span>
            <input
              name="domain"
              defaultValue={settings.domain}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">ফোন</span>
            <input
              name="contact_phone"
              defaultValue={settings.contactPhone}
              placeholder="01XXXXXXXXX"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">ইমেইল</span>
            <input
              name="contact_email"
              defaultValue={settings.contactEmail}
              placeholder="hello@onfirebdtopup.com"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">Telegram লিংক</span>
            <input
              name="telegram_url"
              defaultValue={settings.telegramUrl}
              placeholder="Telegram চ্যানেল/গ্রুপের লিংক পেস্ট করুন"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">Facebook পেজ লিংক</span>
            <input
              name="facebook_url"
              defaultValue={settings.facebookUrl}
              placeholder="https://facebook.com/..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-500">সাপোর্টের সময়</span>
            <input
              name="support_hours"
              defaultValue={settings.supportHours}
              placeholder="যেমন: সকাল ১০টা – রাত ১০টা"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
        </div>

        <fieldset className="rounded-xl border border-slate-200 bg-white/60 p-4">
          <legend className="px-2 text-sm font-bold text-slate-900">
            Flash Sale
          </legend>
          <label className="block text-sm">
            <span className="text-slate-500">
              সেল শেষ হওয়ার সময় (খালি রাখলে Flash Sale দেখাবে না)
            </span>
            <input
              name="flash_sale_ends_at"
              defaultValue={settings.flashSaleEndsAt}
              placeholder="2026-12-05T23:59:00+06:00"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Flash Sale শুধু তখনই দেখাবে যখন (১) এখানে শেষের সময় দেওয়া
            থাকবে এবং (২) কোনো প্যাকের পুরনো দাম (old price) সেট করা থাকবে —
            সেই প্যাকগুলোই ডিসকাউন্ট কার্ড হিসেবে দেখাবে। সেল শেষ হলে
            সেকশনটি নিজে থেকেই লুকিয়ে যাবে।
          </p>
        </fieldset>

        <label className="block text-sm">
          <span className="text-slate-500">লোগো (ছবির URL বা data-URL)</span>
          <input
            name="logo_image"
            defaultValue={settings.logoImage}
            placeholder="খালি রাখলে আগুনের চিহ্ন দেখাবে"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
          />
        </label>


        <fieldset className="rounded-xl border border-slate-200 bg-white/60 p-4">
          <legend className="px-2 text-sm font-bold text-slate-900">নোটিশ</legend>
          <label className="block text-sm">
            <span className="text-slate-500">
              নোটিশের বাক্য (প্রতি লাইনে একটি করে)
            </span>
            <textarea
              name="notice_items"
              rows={4}
              defaultValue={settings.noticeItems.join("\n")}
              placeholder="অর্ডার করা যায় ২৪ ঘণ্টা — কোনো সমস্যা হলে সাপোর্টে মেসেজ করুন।"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
          </label>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            নোটিশটি হোমপেজের উপরে একটি কার্ডে দেখাবে — সব বাক্য একসাথে।
            দর্শক ✕ চাপলে সেই ব্রাউজারে নোটিশটি বন্ধ হয়ে যাবে। সব লাইন মুছে
            দিলে ডিফল্ট নোটিশ দেখাবে।
          </p>
        </fieldset>

        <label className="block text-sm">
          <span className="text-slate-500">ফুটারে স্টোর সম্পর্কে</span>
          <textarea
            name="footer_about"
            rows={3}
            defaultValue={settings.footerAbout}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none"
          />
        </label>

        <button
          type="submit"
          className="rounded-full bg-brand-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-600"
        >
          সংরক্ষণ করুন
        </button>
      </AdminForm>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-500">
        <p className="font-bold text-slate-900">অ্যাডমিন পাসওয়ার্ড</p>
        <p className="mt-1">
          অ্যাডমিন পাসওয়ার্ড সার্ভারের <code className="font-mono text-brand-400">ADMIN_PASSWORD</code>{" "}
          এনভায়রনমেন্ট ভেরিয়েবল থেকে যাচাই করা হয় — এটি ডাটাবেসে সংরক্ষণ করা
          হয় না। পাসওয়ার্ড বদলাতে হলে হোস্টিংয়ের env সেটিংসে বদলাতে হবে।
        </p>
      </div>
    </div>
  );
}
