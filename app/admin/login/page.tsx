"use client";

import { useState } from "react";
import FlameMark from "@/components/FlameMark";
import { safeNextPath } from "@/lib/redirect";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "লগইন করা যায়নি।");
        return;
      }
      // Full page load so the freshly-set admin session cookie is sent
      // with the request: router.push() + router.refresh() raced and
      // could leave the user on /admin/login after a successful login.
      // Honor ?next= when present and safe (same-origin relative path);
      // otherwise land on /admin.
      const next = safeNextPath(
        new URLSearchParams(window.location.search).get("next")
      );
      window.location.href = next ?? "/admin";
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে — আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f8fb] px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-slate-100/70 p-6">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 via-brand-500 to-brand-700">
            <FlameMark className="h-6 w-6" />
          </span>
          <div>
            <p className="text-lg font-black text-slate-900">
              On Fire<span className="text-brand-500">.</span>
            </p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-500/90">
              Admin
            </p>
          </div>
        </div>
        <h1 className="mt-5 text-xl font-black text-slate-900">অ্যাডমিন লগইন</h1>
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-bold text-slate-800">
              পাসওয়ার্ড
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="অ্যাডমিন পাসওয়ার্ড"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
            />
          </div>
          {error && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-600">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-brand-500 py-3 text-sm font-bold text-white hover:bg-brand-600 disabled:opacity-50"
          >
            {submitting ? "যাচাই করা হচ্ছে…" : "লগইন করুন"}
          </button>
        </form>
        <p className="mt-4 text-xs leading-relaxed text-slate-400">
          পাসওয়ার্ড সার্ভারের ADMIN_PASSWORD থেকে যাচাই করা হয় — এটি কোথাও
          সংরক্ষণ করা হয় না।
        </p>
      </div>
    </div>
  );
}
