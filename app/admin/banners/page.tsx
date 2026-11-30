import { getDb } from "@/lib/db";
import { createBanner, updateBanner, deleteBanner } from "@/lib/admin-actions";
import BannerImagePicker from "@/components/BannerImagePicker";
import type { Banner } from "@prisma/client";

function BannerRow({ banner }: { banner: Banner }) {
  return (
    <details className="rounded-2xl border border-white/10 bg-stone-900/60">
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 px-4 py-3">
        <span className="flex min-w-0 items-center gap-3">
          {banner.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={banner.image}
              alt=""
              className="h-10 w-16 shrink-0 rounded-lg object-cover ring-1 ring-white/15"
            />
          ) : (
            <span className="flex h-10 w-16 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 via-orange-500 to-orange-700 text-lg font-black text-white">
              🔥
            </span>
          )}
          <span className="truncate font-bold text-white">{banner.title}</span>
        </span>
        <span className="flex items-center gap-3">
          <span className="text-sm text-stone-400">ক্রম {banner.sortOrder}</span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              banner.active
                ? "bg-emerald-500/15 text-emerald-300"
                : "bg-stone-500/20 text-stone-400"
            }`}
          >
            {banner.active ? "চালু" : "বন্ধ"}
          </span>
        </span>
      </summary>
      <form
        action={updateBanner.bind(null, banner.id)}
        className="space-y-3 border-t border-white/10 p-4"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm sm:col-span-2">
            <span className="text-stone-400">ব্যানার ছবি</span>
            <BannerImagePicker
              inputId={`image-${banner.id}`}
              defaultValue={banner.image}
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">শিরোনাম *</span>
            <input
              name="title"
              defaultValue={banner.title}
              required
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">লিংক (ঐচ্ছিক — বাটনে ক্লিক করলে যাবে)</span>
            <input
              name="link"
              defaultValue={banner.link ?? ""}
              placeholder="যেমন: /#packs অথবা https://…"
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-400">ক্রম (ছোট সংখ্যা আগে দেখাবে)</span>
            <input
              name="sortOrder"
              type="number"
              defaultValue={banner.sortOrder}
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
        </div>
        <label className="block text-sm">
          <span className="text-stone-400">সংক্ষিপ্ত লেখা (ঐচ্ছিক)</span>
          <textarea
            name="subtitle"
            rows={2}
            defaultValue={banner.subtitle ?? ""}
            className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-stone-300">
          <input
            type="checkbox"
            name="active"
            defaultChecked={banner.active}
            className="h-4 w-4 accent-orange-500"
          />
          স্লাইডারে দেখাবে (চালু)
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-full bg-orange-500 px-5 py-2 text-sm font-bold text-white hover:bg-orange-600"
          >
            সংরক্ষণ করুন
          </button>
          <button
            type="submit"
            formAction={deleteBanner.bind(null, banner.id)}
            className="rounded-full border border-red-500/40 bg-red-500/10 px-5 py-2 text-sm font-bold text-red-300 hover:bg-red-500/20"
          >
            মুছুন
          </button>
        </div>
      </form>
    </details>
  );
}

export default async function AdminBannersPage() {
  const db = getDb();
  const banners = db
    ? await db.banner
        .findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] })
        .catch(() => [])
    : [];

  return (
    <div>
      <h1 className="text-2xl font-black text-white">Banners</h1>
      <p className="mt-1 text-sm text-stone-400">
        হোমপেজের ব্যানার স্লাইডার — ব্যানার যোগ, সম্পাদনা, ক্রম বদল ও চালু/বন্ধ
        করুন। স্লাইড প্রতি ৩০ সেকেন্ডে নিজে নিজে বদলায়। ব্যানার না থাকলে হোমে
        ডিফল্ট ৩টি স্লাইড দেখাবে।
      </p>

      <details className="mt-6 rounded-2xl border border-orange-500/30 bg-orange-500/5">
        <summary className="cursor-pointer px-4 py-3 font-bold text-orange-300">
          + নতুন ব্যানার যোগ করুন
        </summary>
        <form action={createBanner} className="space-y-3 border-t border-white/10 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm sm:col-span-2">
              <span className="text-stone-400">ব্যানার ছবি</span>
              <BannerImagePicker inputId="image-new" defaultValue="" />
            </label>
            <label className="block text-sm">
              <span className="text-stone-400">শিরোনাম *</span>
              <input
                name="title"
                required
                placeholder="যেমন: Level Up Pass"
                className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
              />
            </label>
            <label className="block text-sm">
              <span className="text-stone-400">লিংক (ঐচ্ছিক)</span>
              <input
                name="link"
                placeholder="যেমন: /#packs অথবা https://…"
                className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
              />
            </label>
            <label className="block text-sm">
              <span className="text-stone-400">ক্রম</span>
              <input
                name="sortOrder"
                type="number"
                defaultValue={0}
                className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
              />
            </label>
          </div>
          <label className="block text-sm">
            <span className="text-stone-400">সংক্ষিপ্ত লেখা (ঐচ্ছিক)</span>
            <textarea
              name="subtitle"
              rows={2}
              className="mt-1 w-full rounded-lg border border-white/15 bg-stone-950 px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-stone-300">
            <input
              type="checkbox"
              name="active"
              defaultChecked
              className="h-4 w-4 accent-orange-500"
            />
            স্লাইডারে দেখাবে (চালু)
          </label>
          <button
            type="submit"
            className="rounded-full bg-orange-500 px-5 py-2 text-sm font-bold text-white hover:bg-orange-600"
          >
            ব্যানার যোগ করুন
          </button>
        </form>
      </details>

      <div className="mt-6 space-y-3">
        {banners.length === 0 && (
          <p className="rounded-2xl border border-white/10 bg-stone-900/60 p-5 text-sm text-stone-400">
            এখনো কোনো ব্যানার যোগ করা হয়নি — হোমে ডিফল্ট ৩টি স্লাইড দেখাচ্ছে।
            উপরের ফর্ম থেকে নতুন ব্যানার যোগ করুন।
          </p>
        )}
        {banners.map((b) => (
          <BannerRow key={b.id} banner={b} />
        ))}
      </div>
    </div>
  );
}
