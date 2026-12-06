"use client";

import { useActionState } from "react";
import { updateOwnName, type CustomerActionState } from "@/lib/customer-actions";

const initialState: CustomerActionState = { ok: false };

/** Change the display name on the account page. */
export default function EditNameForm({ initialName }: { initialName: string }) {
  const [state, action, pending] = useActionState(updateOwnName, initialState);

  return (
    <form action={action} className="space-y-3">
      <div>
        <label
          htmlFor="edit-name"
          className="mb-1 block text-sm font-bold text-slate-800"
        >
          নাম
        </label>
        <input
          id="edit-name"
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={100}
          defaultValue={initialName}
          autoComplete="name"
          placeholder="আপনার নাম"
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
          ✓ নাম সংরক্ষণ করা হয়েছে।
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-500/25 hover:bg-brand-600 disabled:opacity-50"
      >
        {pending ? "সংরক্ষণ হচ্ছে…" : "নাম সংরক্ষণ করুন"}
      </button>
    </form>
  );
}
