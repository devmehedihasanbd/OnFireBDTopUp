import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "লগইন — On Fire",
  description:
    "On Fire অ্যাকাউন্টে লগইন করে আপনার অর্ডার ও ট্রানজাকশন দেখুন।",
};

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-slate-900">লগইন</h1>
          <p className="mt-1 text-sm text-slate-500">
            চালিয়ে যেতে লগইন করুন অথবা অ্যাকাউন্ট তৈরি করুন।
          </p>
        </div>
        <AuthForm mode="login" />
      </div>
    </div>
  );
}
