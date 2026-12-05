"use client";

import { useActionState, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { AdminActionState } from "@/lib/admin-actions";

const initialState: AdminActionState = { ok: false };

/**
 * Wrapper for admin server-action forms. Shows the action's { ok,
 * error } result inline (success / error message under the form)
 * instead of failing silently, and optionally asks for an inline
 * confirmation before the first submit (delete buttons).
 *
 * The action is a server action bound in the page, e.g.
 * `updatePackage.bind(null, pack.id)` — useActionState calls it as
 * (prevState, formData).
 */
export default function AdminForm({
  action,
  children,
  className,
  confirm,
}: {
  action: (
    prevState: AdminActionState,
    formData: FormData
  ) => Promise<AdminActionState>;
  children: ReactNode;
  className?: string;
  /** When set, the first submit shows this confirmation instead. */
  confirm?: string;
}) {
  const [state, dispatch, pending] = useActionState(action, initialState);
  const [confirming, setConfirming] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const confirmedRef = useRef(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    if (confirm && !confirmedRef.current) {
      e.preventDefault();
      setConfirming(true);
      return;
    }
    confirmedRef.current = false;
  }

  return (
    <form ref={formRef} action={dispatch} onSubmit={handleSubmit} className={className}>
      {children}
      {confirming && (
        <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm">
          <p className="font-bold text-red-700">{confirm}</p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => {
                confirmedRef.current = true;
                setConfirming(false);
                formRef.current?.requestSubmit();
              }}
              className="rounded-full bg-red-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-red-600"
            >
              হ্যাঁ, নিশ্চিত করুন
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-full border border-slate-300 bg-white px-4 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              বাতিল
            </button>
          </div>
        </div>
      )}
      {pending && (
        <p className="mt-2 text-sm text-slate-500">অপেক্ষা করুন…</p>
      )}
      {state.error && (
        <p className="mt-2 rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-sm text-red-600">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="mt-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2 text-sm text-emerald-700">
          সংরক্ষণ হয়েছে।
          {state.refunded ? " ওয়ালেটের টাকা ফেরত দেওয়া হয়েছে।" : ""}
        </p>
      )}
    </form>
  );
}
