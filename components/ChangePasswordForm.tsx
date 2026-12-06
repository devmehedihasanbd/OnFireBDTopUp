"use client";

import { useActionState, useRef } from "react";
import {
  changeOwnPassword,
  type CustomerActionState,
} from "@/lib/customer-actions";

const initialState: CustomerActionState = { ok: false };

/** Change the account password — current password verified first. */
export default function ChangePasswordForm() {
  const [state, action, pending] = useActionState(
    changeOwnPassword,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={(formData) => {
        action(formData);
        // Clear the password fields after submit (success or not) so
        // a typed password never lingers on screen.
        formRef.current?.reset();
      }}
      className="space-y-3"
    >
      <div>
        <label
          htmlFor="current-password"
          className="mb-1 block text-sm font-bold text-slate-800"
        >
          বর্তমান পাসওয়ার্ড
        </label>
        <input
          id="current-password"
          name="currentPassword"
          type="password"
          required
          autoComplete="current-password"
          placeholder="এখনকার পাসওয়ার্ড"
          className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
        />
      </div>
      <div>
        <label
          htmlFor="new-password"
          className="mb-1 block text-sm font-bold text-slate-800"
        >
          নতুন পাসওয়ার্ড
        </label>
        <input
          id="new-password"
          name="newPassword"
          type="password"
          required
          minLength={8}
          maxLength={128}
          autoComplete="new-password"
          placeholder="কমপক্ষে ৮ অক্ষর"
          className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
        />
      </div>
      <div>
        <label
          htmlFor="confirm-password"
          className="mb-1 block text-sm font-bold text-slate-800"
        >
          নতুন পাসওয়ার্ড আবার লিখুন
        </label>
        <input
          id="confirm-password"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          maxLength={128}
          autoComplete="new-password"
          placeholder="নতুন পাসওয়ার্ড আবার লিখুন"
          className="w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
        />
      </div>
      {state.error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-600">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700">
          ✓ পাসওয়ার্ড বদলে দেওয়া হয়েছে — লগইন অবস্থায়ই আছেন।
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-500/25 hover:bg-brand-600 disabled:opacity-50"
      >
        {pending ? "বদলানো হচ্ছে…" : "পাসওয়ার্ড বদলান"}
      </button>
    </form>
  );
}
