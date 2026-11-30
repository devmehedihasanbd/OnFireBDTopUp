import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "যোগাযোগ — On Fire",
  description:
    "অর্ডার, পেমেন্ট বা ডেলিভারি নিয়ে প্রশ্ন থাকলে On Fire সাপোর্টে যোগাযোগ করুন।",
};

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-black text-white">যোগাযোগ</h1>
      <p className="mt-2 text-sm leading-relaxed text-stone-300">
        অর্ডার, পেমেন্ট বা ডেলিভারি নিয়ে কোনো প্রশ্ন থাকলে নিচের যেকোনো
        মাধ্যমে যোগাযোগ করুন। অর্ডার নম্বরটি সাথে রাখলে সাহায্য করা সহজ হয়।
      </p>

      <div className="mt-6 space-y-3">
        {settings.contactPhone && (
          <div className="rounded-2xl border border-white/10 bg-stone-900/60 p-5">
            <p className="text-sm text-stone-400">ফোন</p>
            <a
              href={`tel:${settings.contactPhone.replace(/\s/g, "")}`}
              className="mt-1 block font-mono text-lg font-bold text-white hover:text-orange-400"
            >
              {settings.contactPhone}
            </a>
          </div>
        )}
        {settings.contactEmail && (
          <div className="rounded-2xl border border-white/10 bg-stone-900/60 p-5">
            <p className="text-sm text-stone-400">ইমেইল</p>
            <a
              href={`mailto:${settings.contactEmail}`}
              className="mt-1 block text-lg font-bold text-white hover:text-orange-400"
            >
              {settings.contactEmail}
            </a>
          </div>
        )}
        {settings.telegramUrl && (
          <div className="rounded-2xl border border-white/10 bg-stone-900/60 p-5">
            <p className="text-sm text-stone-400">Telegram সাপোর্ট</p>
            <a
              href={settings.telegramUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 block text-lg font-bold text-sky-400 hover:underline"
            >
              Telegram গ্রুপে মেসেজ করুন →
            </a>
          </div>
        )}
        {!settings.contactPhone && !settings.contactEmail && !settings.telegramUrl && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-sm leading-relaxed text-amber-200">
            যোগাযোগের তথ্য এখনো যোগ করা হয়নি — শীঘ্রই এখানে ফোন নম্বর ও
            Telegram লিংক দেওয়া হবে।
          </div>
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-white/10 bg-stone-900/60 p-5">
        <h2 className="font-bold text-white">অর্ডার ট্র্যাক করতে চান?</h2>
        <p className="mt-1 text-sm text-stone-400">
          অর্ডার নম্বর দিয়ে স্ট্যাটাস দেখে নিন।
        </p>
        <Link
          href="/track"
          className="mt-3 inline-block rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
        >
          ট্র্যাক অর্ডার
        </Link>
      </div>
    </div>
  );
}
