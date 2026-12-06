import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "পাসওয়ার্ড ভুলে গেছেন — On Fire",
  description:
    "On Fire অ্যাকাউন্টের পাসওয়ার্ড ভুলে গেলে অ্যাডমিন রিসেট করে দেন — কীভাবে যোগাযোগ করবেন দেখুন।",
};

/**
 * Forgot-password page — honest path, no email reset.
 *
 * There is no email sending configured on this store (no SMTP), so no
 * email-based reset link can be offered. The only way back in is for
 * the admin to reset the password from /admin → Customers →
 * "পাসওয়ার্ড রিসেট". This page says exactly that and points the
 * customer at the Support / Contact page. No DB writes, no tokens,
 * no emails — nothing here changes any account.
 */
export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-2xl font-black text-slate-900">পাসওয়ার্ড ভুলে গেছেন?</h1>
      <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-600">
        <p>
          On Fire-এ ইমেইলে পাসওয়ার্ড রিসেটের ব্যবস্থা নেই — তাই এখানে
          রিসেট লিংক পাঠানো যায় না।
        </p>
        <p>
          আপনার অ্যাকাউন্টের পাসওয়ার্ড শুধু অ্যাডমিন রিসেট করে দিতে
          পারবেন। সাপোর্টে যোগাযোগ করুন এবং আপনার{" "}
          <strong className="text-slate-900">
            রেজিস্টার করা মোবাইল নম্বরটি
          </strong>{" "}
          জানান — নম্বরটি মিলিয়ে অ্যাডমিন আপনার পাসওয়ার্ড রিসেট করে
          দেবেন, তারপর আপনি নতুন পাসওয়ার্ড দিয়ে লগইন করতে পারবেন।
        </p>
        <p>
          যোগাযোগের মাধ্যমগুলো{" "}
          <Link href="/page/contact-us" className="font-bold text-brand-500 hover:underline">
            যোগাযোগ পাতায়
          </Link>{" "}
          দেওয়া আছে — ফুটারের Contact &amp; Support অংশেও একই তথ্য
          পাবেন।
        </p>
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-amber-700">
          আপনার পাসওয়ার্ড কাউকে জানাবেন না — সাপোর্ট কখনোই আপনার
          পাসওয়ার্ড চাইবে না, শুধু মোবাইল নম্বরটি জানতে চাইবে।
        </p>
      </div>
      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="font-bold text-brand-500 hover:underline">
          ← লগইন পাতায় ফিরুন
        </Link>
      </p>
    </div>
  );
}
