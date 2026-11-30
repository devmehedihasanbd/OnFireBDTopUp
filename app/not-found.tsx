import Link from "next/link";
import FlameMark from "@/components/FlameMark";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <FlameMark className="mx-auto h-14 w-14" />
      <h1 className="mt-4 text-3xl font-black text-slate-900">পাতাটি পাওয়া যায়নি</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">
        আপনি যে পাতাটি খুঁজছেন সেটি নেই, সরানো হয়েছে, অথবা লিংকটি ভুল। প্যাকটি
        এখনো চালু না হয়েও থাকতে পারে।
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/#topup"
          className="rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white hover:bg-brand-600"
        >
          প্যাক দেখুন
        </Link>
        <Link
          href="/"
          className="rounded-full border border-slate-300 bg-slate-50 px-6 py-3 text-sm font-bold text-slate-900 hover:bg-slate-100"
        >
          হোমে ফিরুন
        </Link>
      </div>
    </div>
  );
}
