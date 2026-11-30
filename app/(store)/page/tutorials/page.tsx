import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "কীভাবে অর্ডার করবেন — On Fire",
  description:
    "ধাপে ধাপে শিখুন: Free Fire UID খুঁজুন, প্যাক বেছে নিন, পেমেন্ট করুন ও অর্ডার ট্র্যাক করুন।",
};

const STEPS = [
  {
    title: "১. আপনার Free Fire UID খুঁজুন",
    text: "গেম খুলে উপরে বামে আপনার প্রোফাইলে ট্যাপ করুন। নামের নিচে ৮–১০ সংখ্যার যে আইডি দেখা যায়, সেটাই আপনার UID। UID কপি করে রাখুন।",
  },
  {
    title: "২. অ্যাকাউন্ট খুলুন (ঐচ্ছিক)",
    text: "অর্ডার করতে অ্যাকাউন্ট লাগে না — তবে অ্যাকাউন্ট থাকলে আপনার সব অর্ডার ও ট্রানজাকশন এক জায়গায় দেখতে পারবেন। নাম, মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে রেজিস্টার করুন।",
  },
  {
    title: "৩. প্যাক বেছে নিন",
    text: "হোমপেজ থেকে ডায়মন্ড প্যাক, FF Like, Weekly বা Monthly মেম্বারশিপ — যেটা দরকার সেটা বেছে নিয়ে 'টপ-আপ করুন' বাটনে ট্যাপ করুন। FF Like হলো প্রোফাইলের লাইক — এটি ডায়মন্ড নয়।",
  },
  {
    title: "৪. UID ও মোবাইল নম্বর দিন",
    text: "অর্ডার ফর্মে আপনার UID, গেমের নাম (ঐচ্ছিক) ও মোবাইল নম্বর দিন। UID ভুল হলে ডায়মন্ড অন্য অ্যাকাউন্টে চলে যাবে — তাই দুইবার মিলিয়ে নিন।",
  },
  {
    title: "৫. পেমেন্ট করুন",
    text: "bKash, Nagad বা Rocket — যেকোনো একটিতে সাইটে দেখানো নম্বরে টাকা পাঠান (Send Money)। পেমেন্টের পর পাওয়া ট্রানজাকশন আইডি (TrxID) ফর্মে লিখুন।",
  },
  {
    title: "৬. অর্ডার করুন ও ট্র্যাক করুন",
    text: "'অর্ডার করুন' চাপুন। অর্ডার নম্বরটি সংরক্ষণ করুন — সেটা দিয়ে ট্র্যাক পাতা থেকে যেকোনো সময় স্ট্যাটাস দেখতে পারবেন।",
  },
  {
    title: "৭. ওয়ালেটে টাকা যোগ করুন (ঐচ্ছিক)",
    text: "অ্যাকাউন্ট থাকলে 'অ্যাড ফান্ড' পাতা থেকে আগে থেকে টাকা যোগ করে রাখতে পারেন। পেমেন্ট নম্বরে টাকা পাঠিয়ে পরিমাণ ও ট্রানজাকশন আইডি জমা দিন — যাচাই শেষে ফান্ড যোগ হবে, স্ট্যাটাস ট্রানজাকশন পাতায় দেখা যাবে।",
  },
];

export default function TutorialsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-black text-slate-900">কীভাবে অর্ডার করবেন</h1>
      <p className="mt-1 text-sm text-slate-500">
        প্রথমবার অর্ডার করছেন? নিচের ৭টি ধাপ অনুসরণ করুন — পুরো কাজটি ২–৩
        মিনিটের।
      </p>

      <div className="mt-6 space-y-4">
        {STEPS.map((s) => (
          <div
            key={s.title}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <h2 className="font-bold text-slate-900">{s.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{s.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-brand-500/25 bg-brand-500/10 p-5">
        <h2 className="font-bold text-slate-900">মনে রাখবেন</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
          <li>আমরা কখনো আপনার গেমের পাসওয়ার্ড চাইবো না — শুধু UID দরকার।</li>
          <li>AI Premium Pack-এর জন্য UID লাগে না — অ্যাকসেস আপনার ইমেইলে পাঠানো হয়।</li>
          <li>পেমেন্ট শুধু সাইটে দেখানো নম্বরেই করবেন।</li>
          <li>ট্রানজাকশন আইডি ছাড়া অর্ডার যাচাই করা যায় না।</li>
        </ul>
        <Link
          href="/#topup"
          className="mt-4 inline-block rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-600"
        >
          প্যাক দেখুন →
        </Link>
      </div>
    </div>
  );
}
