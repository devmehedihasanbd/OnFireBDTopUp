import type { Metadata } from "next";
import { Suspense } from "react";
import TrackForm from "@/components/TrackForm";

export const metadata: Metadata = {
  title: "অর্ডার ট্র্যাক করুন — On Fire",
  description:
    "অর্ডার নম্বর দিয়ে আপনার Free Fire টপ-আপ অর্ডারের স্ট্যাটাস দেখুন।",
};

export default function TrackPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-black text-white">অর্ডার ট্র্যাক করুন</h1>
      <p className="mt-1 text-sm text-stone-400">
        অর্ডারের সময় পাওয়া অর্ডার নম্বরটি দিন — স্ট্যাটাস দেখতে পারবেন।
      </p>
      <div className="mt-6 rounded-2xl border border-white/10 bg-stone-900/60 p-6">
        <Suspense>
          <TrackForm />
        </Suspense>
      </div>
    </div>
  );
}
