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
      <h1 className="text-2xl font-black text-white">লগইন</h1>
      <p className="mt-1 text-sm text-stone-400">
        আপনার অ্যাকাউন্টে লগইন করে অর্ডার ও ট্রানজাকশন দেখুন।
      </p>
      <div className="mt-6 rounded-2xl border border-white/10 bg-stone-900/60 p-6">
        <AuthForm mode="login" />
      </div>
    </div>
  );
}
