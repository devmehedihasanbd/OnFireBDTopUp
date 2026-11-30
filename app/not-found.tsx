import Link from "next/link";
import FlameMark from "@/components/FlameMark";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <FlameMark className="mx-auto h-14 w-14" />
      <h1 className="mt-4 text-3xl font-black text-white">পাতাটি পাওয়া যায়নি</h1>
      <p className="mt-2 text-sm leading-relaxed text-stone-400">
        আপনি যে পাতাটি খুঁজছেন সেটি নেই, সরানো হয়েছে, অথবা লিংকটি ভুল। প্যাকটি
        এখনো চালু না হয়েও থাকতে পারে।
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/#packs"
          className="rounded-full bg-orange-500 px-6 py-3 text-sm font-bold text-white hover:bg-orange-600"
        >
          প্যাক দেখুন
        </Link>
        <Link
          href="/"
          className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-bold text-white hover:bg-white/10"
        >
          হোমে ফিরুন
        </Link>
      </div>
    </div>
  );
}
