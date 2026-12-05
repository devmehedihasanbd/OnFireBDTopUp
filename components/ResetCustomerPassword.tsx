"use client";

import { useActionState, useState } from "react";
import {
  resetCustomerPassword,
  type ResetCustomerPasswordState,
} from "@/lib/admin-actions";

const initialState: ResetCustomerPasswordState = { ok: false };

function ResetForm({
  customerId,
  name,
  onCancel,
}: {
  customerId: string;
  name: string;
  onCancel: () => void;
}) {
  const [state, action, pending] = useActionState(
    resetCustomerPassword,
    initialState
  );

  return (
    <form action={action} className="mt-2 w-64 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <input type="hidden" name="customerId" value={customerId} />
      <label className="mb-1 block text-xs font-bold text-slate-700">
        নতুন পাসওয়ার্ড
      </label>
      <input
        type="password"
        name="password"
        required
        minLength={8}
        maxLength={128}
        autoComplete="new-password"
        placeholder="কমপক্ষে ৮ অক্ষর"
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
      />
      <label className="mb-1 mt-2 block text-xs font-bold text-slate-700">
        আবার লিখুন
      </label>
      <input
        type="password"
        name="confirmPassword"
        required
        minLength={8}
        maxLength={128}
        autoComplete="new-password"
        placeholder="পাসওয়ার্ড আবার লিখুন"
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none"
      />
      {state.error && (
        <p className="mt-2 rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-xs text-red-600">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="mt-2 rounded-lg border border-green-500/30 bg-green-500/10 p-2 text-xs text-green-700">
          পাসওয়ার্ড বদলে দেওয়া হয়েছে। {name} এখন নতুন পাসওয়ার্ড দিয়ে
          লগইন করতে পারবেন।
        </p>
      )}
      <div className="mt-2 flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-brand-500 px-3 py-2 text-xs font-bold text-white hover:bg-brand-600 disabled:opacity-50"
        >
          {pending ? "অপেক্ষা করুন…" : "সেভ করুন"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
        >
          বাতিল
        </button>
      </div>
    </form>
  );
}

/** Per-customer password reset on the admin customers page. */
export default function ResetCustomerPassword({
  customerId,
  name,
}: {
  customerId: string;
  name: string;
}) {
  const [open, setOpen] = useState(false);
  const [nonce, setNonce] = useState(0);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setNonce((n) => n + 1);
          setOpen(true);
        }}
        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
      >
        পাসওয়ার্ড রিসেট
      </button>
    );
  }

  return (
    <ResetForm
      key={nonce}
      customerId={customerId}
      name={name}
      onCancel={() => setOpen(false)}
    />
  );
}
