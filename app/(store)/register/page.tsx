import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "অ্যাকাউন্ট তৈরি করুন — On Fire",
  description:
    "On Fire-এ অ্যাকাউন্ট খুলুন — আপনার সব Free Fire টপ-আপ অর্ডার ও ট্রানজাকশন এক জায়গায় দেখুন।",
};

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-slate-900">
            অ্যাকাউন্ট তৈরি করুন
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            নাম, মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে অ্যাকাউন্ট খুলুন — সাইন
            আপ করলেই আপনি অটোমেটিক লগইন হয়ে যাবেন।
          </p>
        </div>
        <AuthForm mode="register" />
      </div>
    </div>
  );
}
