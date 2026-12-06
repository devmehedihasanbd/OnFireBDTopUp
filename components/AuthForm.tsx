"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Spinner from "@/components/Spinner";
import { safeNextPath } from "@/lib/redirect";

/**
 * Shared phone + password form for login and register.
 *
 * Layout mirrors the reference site's auth card: label above each
 * field, "Forgot?" on the password label row, show/hide eye on
 * password fields, a remember-me checkbox on login, a full-width
 * violet submit, and the switch-account link at the bottom.
 * Differences from the reference are deliberate and kept: On Fire
 * accounts are PHONE based (no email field, no Google sign-in —
 * no OAuth apps exist for it, so a button would be fake).
 *
 * Auto-login after signup: a fresh registration already sets the
 * session cookie server-side, so after a 200 the form checks
 * /api/auth/me — a session means a fresh account and the user is
 * sent straight to ?next= (or /account) with no wait. No session
 * means the phone was already registered: the API answer stays
 * the same generic 200 (no enumeration), and the user is sent to
 * /login with a notice instead of bouncing off /account.
 *
 * The /me probe is guarded (own try/catch + ~8s timeout): a probe
 * failure after signup must never turn a successful signup into a
 * "network problem" — the user is sent to /account and the server
 * decides. After login the session is verified the same way before
 * redirecting, so a cookie that did not stick shows a clear error
 * instead of a silent bounce back to /login.
 */
const AUTH_NOTICE_KEY = "onfire_auth_notice";

/** Session probe with its own timeout. `ok: false` means the probe
 *  itself failed (network/timeout/non-JSON/non-200) — callers must
 *  NOT read that as "no session". `ok: true` with no customer means
 *  the server answered and there is genuinely no session. */
type MeResult = { ok: true; customer?: unknown } | { ok: false };

async function fetchMe(): Promise<MeResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch("/api/auth/me", { signal: controller.signal });
    if (!res.ok) return { ok: false };
    const data = (await res.json().catch(() => null)) as {
      customer?: unknown;
    } | null;
    if (!data || typeof data !== "object") return { ok: false };
    return { ok: true, customer: data.customer ?? null };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}

function readNext(): string | null {
  return safeNextPath(
    new URLSearchParams(window.location.search).get("next")
  );
}

function EyeIcon({ off }: { off?: boolean }) {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
      {off && <line x1="3" y1="3" x2="21" y2="21" />}
    </svg>
  );
}

export default function AuthForm({
  mode,
}: {
  mode: "login" | "register";
}) {
  const isLogin = mode === "login";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // A notice left by the register flow (already-registered phone)
  // is shown once on the login form, then cleared.
  useEffect(() => {
    if (!isLogin) return;
    try {
      const saved = sessionStorage.getItem(AUTH_NOTICE_KEY);
      if (saved) {
        setNotice(saved);
        sessionStorage.removeItem(AUTH_NOTICE_KEY);
      }
    } catch {
      // Session storage unavailable — the notice is best-effort only.
    }
  }, [isLogin]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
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
            : { remember }),
          phone: phone.trim(),
          password,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!res.ok) {
        setError(data?.error ?? "কিছু একটা ভুল হয়েছে — আবার চেষ্টা করুন।");
        return;
      }
      if (mode === "register") {
        // Fresh account: the register response already set the
        // session cookie, so /me answers with the customer and
        // the user is logged in — go straight to ?next= (or
        // /account), no wait, like the reference site.
        // Already-registered phone: the API deliberately set no
        // cookie (enumeration defence), so /me answers null and
        // the user is sent to /login with a clear notice instead
        // of bouncing off /account.
        // Probe failure (network/timeout): never turn a successful
        // signup into an error — send the user to /account and let
        // the server decide (valid session loads the profile, no
        // session bounces to /login).
        const me = await fetchMe();
        if (!me.ok) {
          setSuccess("অ্যাকাউন্ট তৈরি হয়েছে — স্বাগতম!");
          window.location.href = readNext() ?? "/account";
        } else if (me.customer) {
          setSuccess("অ্যাকাউন্ট তৈরি হয়েছে — স্বাগতম!");
          window.location.href = readNext() ?? "/account";
        } else {
          try {
            sessionStorage.setItem(
              AUTH_NOTICE_KEY,
              "এই নম্বরে ইতিমধ্যে অ্যাকাউন্ট আছে — লগইন করুন।"
            );
          } catch {
            // Session storage unavailable — plain redirect still works.
          }
          window.location.href = "/login";
        }
        return;
      }
      // Verify the session before redirecting: if the cookie did
      // not stick, /account would 307-bounce back to /login with
      // no message. Show a clear error and stay here instead.
      const me = await fetchMe();
      if (!me.ok || !me.customer) {
        setError("লগইন সম্পূর্ণ হয়নি — আবার চেষ্টা করুন।");
        return;
      }
      // Full page load so the freshly-set session cookie is sent with
      // the request: router.push() + router.refresh() raced and could
      // leave the user on /login even though login had succeeded.
      // Honor ?next= when present and safe (same-origin relative path);
      // otherwise land on /account. Read from window.location so the
      // login page stays statically prerenderable (no useSearchParams
      // Suspense boundary needed).
      window.location.href = readNext() ?? "/account";
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে — আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none";
  const labelClass = "mb-1 block text-sm font-bold text-slate-800";

  return (
    <form onSubmit={submit} className="space-y-5">
      {!isLogin && (
        <div>
          <label htmlFor="name" className={labelClass}>
            আপনার নাম <span className="text-brand-500">*</span>
          </label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            autoComplete="name"
            placeholder="যেমন: মেহেদী হাসান"
            className={inputClass}
          />
        </div>
      )}

      <div>
        <label htmlFor="phone" className={labelClass}>
          মোবাইল নম্বর <span className="text-brand-500">*</span>
        </label>
        <input
          id="phone"
          inputMode="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, ""))}
          maxLength={11}
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
          className={inputClass}
        />
      </div>

      <div className={isLogin ? "" : "grid gap-5 sm:grid-cols-2"}>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="password" className="block text-sm font-bold text-slate-800">
              পাসওয়ার্ড <span className="text-brand-500">*</span>
            </label>
            {isLogin && (
              <Link
                href="/forgot-password"
                className="text-sm font-bold text-brand-500 hover:underline"
              >
                পাসওয়ার্ড ভুলে গেছেন?
              </Link>
            )}
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isLogin ? "current-password" : "new-password"}
              placeholder={isLogin ? "আপনার পাসওয়ার্ড" : "কমপক্ষে ৮ অক্ষর"}
              className={`${inputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখান"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <EyeIcon off={showPassword} />
            </button>
          </div>
        </div>

        {!isLogin && (
          <div>
            <label htmlFor="confirmPassword" className={labelClass}>
              পাসওয়ার্ড আবার লিখুন <span className="text-brand-500">*</span>
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="উপরের পাসওয়ার্ডটি আবার লিখুন"
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label={
                  showConfirmPassword
                    ? "পাসওয়ার্ড লুকান"
                    : "পাসওয়ার্ড দেখান"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <EyeIcon off={showConfirmPassword} />
              </button>
            </div>
          </div>
        )}
      </div>

      {isLogin && (
        <label className="flex cursor-pointer select-none items-center gap-2 text-sm font-medium text-slate-500">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-[18px] w-[18px] cursor-pointer accent-brand-500"
          />
          আমাকে মনে রাখুন
        </label>
      )}

      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {notice && (
        <p className="rounded-xl border border-brand-500/30 bg-brand-500/10 p-3 text-sm text-brand-600">
          {notice}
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
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 hover:bg-brand-600 disabled:opacity-50"
      >
        {submitting && <Spinner className="h-4 w-4" />}
        {submitting
          ? "অপেক্ষা করুন…"
          : isLogin
            ? "লগইন করুন"
            : "অ্যাকাউন্ট তৈরি করুন"}
      </button>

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
