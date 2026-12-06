/* ------------------------------------------------------------------ */
/*  Customer self-service server actions (own account only).           */
/*                                                                     */
/*  Every action re-checks the customer session and only ever touches  */
/*  the logged-in customer's own row — no customerId is accepted from  */
/*  the client. Returns { ok, error } like lib/admin-actions.ts.       */
/*  Changing the password keeps the current session: the session token */
/*  is id + expiry signed with the session secret, not bound to the    */
/*  password, so no re-login is needed.                                */
/* ------------------------------------------------------------------ */

"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { getCurrentCustomer } from "@/lib/customer-session";
import {
  hashPassword,
  passwordPolicyError,
  verifyPassword,
} from "@/lib/customer-auth";

/** Mutating customer action result — same shape as AdminActionState. */
export type CustomerActionState = {
  ok: boolean;
  error?: string;
};

const NOT_LOGGED_IN: CustomerActionState = {
  ok: false,
  error: "লগইন করা নেই — আবার লগইন করুন।",
};
const NO_DB: CustomerActionState = {
  ok: false,
  error: "ডাটাবেস সংযুক্ত নেই।",
};

/** Change the logged-in customer's display name (2–100 chars). */
export async function updateOwnName(
  _prev: CustomerActionState,
  form: FormData
): Promise<CustomerActionState> {
  const customer = await getCurrentCustomer();
  if (!customer) return NOT_LOGGED_IN;
  const db = getDb();
  if (!db) return NO_DB;
  const name = String(form.get("name") ?? "").trim();
  if (name.length < 2) {
    return { ok: false, error: "নাম কমপক্ষে ২ অক্ষরের হতে হবে।" };
  }
  if (name.length > 100) {
    return { ok: false, error: "নাম ১০০ অক্ষরের বেশি হতে পারবে না।" };
  }
  if (name === customer.name) {
    return { ok: false, error: "নতুন নাম আগের নামের মতোই আছে।" };
  }
  try {
    await db.customer.update({
      where: { id: customer.id },
      data: { name },
    });
    revalidatePath("/account");
    return { ok: true };
  } catch {
    return { ok: false, error: "নাম বদলানো যায়নি — আবার চেষ্টা করুন।" };
  }
}

/** Change the logged-in customer's password.
 *  The CURRENT password is verified first; the new one follows the
 *  same policy as registration (min 8 / max 128 characters). */
export async function changeOwnPassword(
  _prev: CustomerActionState,
  form: FormData
): Promise<CustomerActionState> {
  const customer = await getCurrentCustomer();
  if (!customer) return NOT_LOGGED_IN;
  const db = getDb();
  if (!db) return NO_DB;
  const currentPassword = String(form.get("currentPassword") ?? "");
  const newPassword = String(form.get("newPassword") ?? "");
  const confirmPassword = String(form.get("confirmPassword") ?? "");
  if (!customer.passwordHash) {
    return {
      ok: false,
      error: "এই অ্যাকাউন্টে পাসওয়ার্ড সেট করা নেই — সাপোর্টে যোগাযোগ করুন।",
    };
  }
  if (!verifyPassword(currentPassword, customer.passwordHash)) {
    return { ok: false, error: "বর্তমান পাসওয়ার্ডটি সঠিক নয়।" };
  }
  const policyError = passwordPolicyError(newPassword);
  if (policyError) return { ok: false, error: policyError };
  if (newPassword !== confirmPassword) {
    return { ok: false, error: "দুটি নতুন পাসওয়ার্ড মিলছে না — আবার লিখুন।" };
  }
  if (newPassword === currentPassword) {
    return {
      ok: false,
      error: "নতুন পাসওয়ার্ড বর্তমান পাসওয়ার্ড থেকে আলাদা হতে হবে।",
    };
  }
  try {
    await db.customer.update({
      where: { id: customer.id },
      data: { passwordHash: hashPassword(newPassword) },
    });
    revalidatePath("/account");
    return { ok: true };
  } catch {
    return { ok: false, error: "পাসওয়ার্ড বদলানো যায়নি — আবার চেষ্টা করুন।" };
  }
}
