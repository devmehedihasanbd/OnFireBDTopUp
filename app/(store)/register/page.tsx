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
      <h1 className="text-2xl font-black text-slate-900">অ্যাকাউন্ট তৈরি করুন</h1>
      <p className="mt-1 text-sm text-slate-500">
        নাম, মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে অ্যাকাউন্ট খুলুন — আগের গেস্ট
        অর্ডারগুলো একই নম্বরে থাকলে সেগুলোও এখানে দেখা যাবে।
      </p>
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <AuthForm mode="register" />
      </div>
    </div>
  );
}
