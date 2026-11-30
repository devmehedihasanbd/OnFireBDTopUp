import Link from "next/link";
import { getSettings, PAYMENT_METHODS } from "@/lib/settings";

export default async function Footer() {
  const settings = await getSettings();

  return (
    <footer className="border-t border-white/10 bg-[#090807]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="text-lg font-black text-white">
            {settings.storeName}
            <span className="text-orange-500">.</span>{" "}
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-400/90">
              {settings.storeTagline}
            </span>
          </p>
          <p className="mt-2 text-sm leading-relaxed text-stone-400">
            {settings.footerAbout}
          </p>
          <p className="mt-3 text-xs text-stone-500">{settings.domain}</p>
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-stone-300">
            দরকারি লিংক
          </p>
          <ul className="mt-3 space-y-2 text-sm text-stone-400">
            <li>
              <Link href="/track" className="hover:text-orange-400">
                অর্ডার ট্র্যাক করুন
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-orange-400">
                আমার অর্ডার
              </Link>
            </li>
            <li>
              <Link href="/add-funds" className="hover:text-orange-400">
                অ্যাড ফান্ড
              </Link>
            </li>
            <li>
              <Link href="/page/tutorials" className="hover:text-orange-400">
                কীভাবে অর্ডার করবেন
              </Link>
            </li>
            <li>
              <Link href="/page/contact-us" className="hover:text-orange-400">
                যোগাযোগ
              </Link>
            </li>
            <li>
              <Link href="/page/terms-and-conditions" className="hover:text-orange-400">
                শর্তাবলি
              </Link>
            </li>
            <li>
              <Link href="/page/return-and-refund-policy" className="hover:text-orange-400">
                রিফান্ড নীতি
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-stone-300">
            পেমেন্ট
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PAYMENT_METHODS.map((m) => (
              <span
                key={m.key}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-bold text-stone-200"
              >
                {m.label}
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm text-stone-400">
            পেমেন্ট করুন bKash, Nagad অথবা Rocket-এ — ট্রানজাকশন আইডি দিয়ে
            অর্ডার করুন।
          </p>
          <p className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3 text-xs leading-relaxed text-stone-400">
            📱 মোবাইলে অ্যাপের মতো ব্যবহার করতে ব্রাউজারের মেনু (⋮) থেকে
            “Add to Home screen” চাপুন — হোম স্ক্রিনে On Fire আইকন যোগ হবে।
          </p>
          {settings.telegramUrl && (
            <p className="mt-2 text-sm">
              <a
                href={settings.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-sky-400 hover:underline"
              >
                Telegram সাপোর্ট →
              </a>
            </p>
          )}
          {settings.facebookUrl && (
            <p className="mt-2 text-sm">
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-sky-400 hover:underline"
              >
                Facebook পেজ →
              </a>
            </p>
          )}
        </div>
      </div>
      <div className="border-t border-white/5 py-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} {settings.storeName} · {settings.domain} · সর্বস্বত্ব
        সংরক্ষিত
      </div>
    </footer>
  );
}
