"use client";

import { useState } from "react";
import Link from "next/link";
import { safeNextPath } from "@/lib/redirect";

/** Shared phone + password form for login and register. */
export default function AuthForm({
  mode,
}: {
  mode: "login" | "register";
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (mode === "register" && name.trim().length < 2) {
      setError("আপনার নাম দিন।");
      return;
    }
    if (mode === "register" && name.trim().length > 100) {
      setError("নাম ১০০ অক্ষরের মধ্যে লিখুন।");
      return;
    }
    if (!/^01[3-9]\d{8}$/.test(phone.trim())) {
      setError("সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)।");
      return;
    }
    if (mode === "register" && password.length < 8) {
      setError("পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।");
      return;
    }
    if (mode === "register" && password.length > 128) {
      setError("পাসওয়ার্ড ১২৮ অক্ষরের বেশি হতে পারবে না।");
      return;
    }
    if (mode === "register" && password !== confirmPassword) {
      setError("দুটি পাসওয়ার্ড মিলছে না — আবার লিখুন।");
      return;
    }
    if (mode === "login" && !password) {
      setError("পাসওয়ার্ড দিন।");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(mode === "register"
            ? { name: name.trim(), confirmPassword }
            : {}),
          phone: phone.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "কিছু একটা ভুল হয়েছে — আবার চেষ্টা করুন।");
        return;
      }
      if (mode === "register") {
        // The register endpoint answers the same way whether the
        // phone is new or already registered (no enumeration), so
        // the message stays generic for both cases. A fresh account
        // already has its session cookie and lands on /account; an
        // existing account has none and /account bounces to /login.
        setSuccess(
          "অ্যাকাউন্ট তৈরি হয়েছে অথবা এই নম্বরে অ্যাকাউন্ট আছে — লগইন করুন।"
        );
        setTimeout(() => {
          window.location.href = "/account";
        }, 1500);
        return;
      }
      // Full page load so the freshly-set session cookie is sent with
      // the request: router.push() + router.refresh() raced and could
      // leave the user on /login even though login had succeeded.
      // Honor ?next= when present and safe (same-origin relative path);
      // otherwise land on /account. Read from window.location so the
      // login page stays statically prerenderable (no useSearchParams
      // Suspense boundary needed).
      const next = safeNextPath(
        new URLSearchParams(window.location.search).get("next")
      );
      window.location.href = next ?? "/account";
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে — আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  }

  const isLogin = mode === "login";

  return (
    <form onSubmit={submit} className="space-y-4">
      {!isLogin && (
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-bold text-slate-800">
            আপনার নাম <span className="text-brand-500">*</span>
          </label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            placeholder="যেমন: মেহেদী হাসান"
            className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
          />
        </div>
      )}
      <div>
        <label htmlFor="phone" className="mb-1 block text-sm font-bold text-slate-800">
          মোবাইল নম্বর <span className="text-brand-500">*</span>
        </label>
        <input
          id="phone"
          inputMode="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, ""))}
          placeholder="01XXXXXXXXX"
          className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-bold text-slate-800">
          পাসওয়ার্ড <span className="text-brand-500">*</span>
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={isLogin ? "আপনার পাসওয়ার্ড" : "কমপক্ষে ৮ অক্ষর"}
          className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
        />
      </div>
      {!isLogin && (
        <div>
          <label htmlFor="confirmPassword" className="mb-1 block text-sm font-bold text-slate-800">
            পাসওয়ার্ড আবার লিখুন <span className="text-brand-500">*</span>
          </label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="উপরের পাসওয়ার্ডটি আবার লিখুন"
            className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
          />
        </div>
      )}

      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {success && (
        <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700">
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-brand-500 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 hover:bg-brand-600 disabled:opacity-50"
      >
        {submitting ? "অপেক্ষা করুন…" : isLogin ? "লগইন করুন" : "অ্যাকাউন্ট তৈরি করুন"}
      </button>

      {isLogin && (
        <p className="text-center text-sm">
          <Link href="/forgot-password" className="font-bold text-brand-500 hover:underline">
            পাসওয়ার্ড ভুলে গেছেন?
          </Link>
        </p>
      )}

      <p className="text-center text-sm text-slate-500">
        {isLogin ? (
          <>
            অ্যাকাউন্ট নেই?{" "}
            <Link href="/register" className="font-bold text-brand-500 hover:underline">
              রেজিস্টার করুন
            </Link>
          </>
        ) : (
          <>
            অ্যাকাউন্ট আছে?{" "}
            <Link href="/login" className="font-bold text-brand-500 hover:underline">
              লগইন করুন
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
