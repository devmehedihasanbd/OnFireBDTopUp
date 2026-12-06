/* ------------------------------------------------------------------ */
/*  Customer account authentication (optional accounts).               */
/*                                                                     */
/*  - Passwords: PBKDF2-SHA256, 100k iterations, per-user salt.        */
/*  - Sessions: HMAC-SHA256 signed tokens `v1.<id>.<expiry>.<sig>`     */
/*    over "customer-session", mirroring the admin session pattern.    */
/*  - The HMAC secret lives in the Setting table                       */
/*    (key: customer_session_secret) so no env change is needed;      */
/*    it is created once, lazily, and never leaves the server.         */
/*  - Cookie: `onfire_customer`, HttpOnly, SameSite=Lax, Secure in     */
/*    production, Path=/, 30-day max-age by default. "Remember me"     */
/*    (login) keeps the 30-day session; without it the token lives     */
/*    24 hours and the cookie is a browser-session cookie.             */
/*  - Guest ordering is untouched: a Customer row only becomes an      */
/*    account when its owner registers with that phone number.         */
/* ------------------------------------------------------------------ */

import {
  createHmac,
  pbkdf2Sync,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import type { PrismaClient } from "@prisma/client";

export const CUSTOMER_COOKIE_NAME = "onfire_customer";
export const CUSTOMER_SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days
/** Short session for a login without "remember me": 24 hours. */
export const CUSTOMER_SESSION_TTL_SHORT_SECONDS = 24 * 60 * 60;
const SESSION_SECRET_KEY = "customer_session_secret";

/** Bangladeshi mobile, same rule as checkout. */
export function normalizePhone(raw: string): string {
  return (raw ?? "").replace(/[\s-]/g, "");
}

export function isValidBdMobile(phone: string): boolean {
  return /^01[3-9]\d{8}$/.test(phone);
}

/** Hash a password for storage: `pbkdf2$100000$<saltHex>$<hashHex>`. */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = pbkdf2Sync(password, salt, 100000, 32, "sha256").toString("hex");
  return `pbkdf2$100000$${salt}$${hash}`;
}

/** Timing-safe password check against a stored hash. */
export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations <= 0) return false;
  let expected: Buffer;
  try {
    expected = Buffer.from(parts[3], "hex");
  } catch {
    return false;
  }
  const actual = pbkdf2Sync(password, parts[2], iterations, 32, "sha256");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/**
 * Fixed dummy hash for the login timing oracle (see the login route).
 * When no customer exists for a phone, or the row has no passwordHash,
 * login still runs verifyPassword() against this hash — same PBKDF2
 * cost (100k iterations, unchanged) and same failure result — so the
 * response time does not reveal whether the phone is registered.
 * This is NOT a real credential: no password ever verifies against
 * it (it is a constant, never stored in the database).
 */
export const DUMMY_PASSWORD_HASH =
  "pbkdf2$100000$0123456789abcdef0123456789abcdef$0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

/** Password policy (Fix Round 1): min 8, max 128 characters.
 *  The max bounds the input to the synchronous PBKDF2 call (a CPU
 *  DoS vector when unbounded). Iteration count stays 100k — do NOT
 *  change it in this round. */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

/** Validate a password against the policy; Bengali error or null. */
export function passwordPolicyError(password: string): string | null {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।";
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return "পাসওয়ার্ড ১২৮ অক্ষরের বেশি হতে পারবে না।";
  }
  return null;
}

/**
 * Read the session secret, creating it once if it does not exist yet.
 *
 * DB first so existing sessions keep working; env fallback
 * (CUSTOMER_SESSION_SECRET) unblocks auth if the Setting table is
 * ever unavailable. The secret value itself is never logged.
 */
export async function getSessionSecret(db: PrismaClient): Promise<string> {
  try {
    const row = await db.setting.findUnique({ where: { key: SESSION_SECRET_KEY } });
    if (row) return row.value;
    const secret = randomBytes(32).toString("hex");
    const created = await db.setting.upsert({
      where: { key: SESSION_SECRET_KEY },
      update: {},
      create: { key: SESSION_SECRET_KEY, value: secret },
    });
    return created.value;
  } catch (err) {
    const envSecret = process.env.CUSTOMER_SESSION_SECRET;
    if (envSecret) {
      console.error(
        "[customer-auth] Setting table read failed, falling back to CUSTOMER_SESSION_SECRET:",
        err instanceof Error ? err.message : err
      );
      return envSecret;
    }
    console.error(
      "[customer-auth] Failed to read session secret and no CUSTOMER_SESSION_SECRET fallback is set:",
      err instanceof Error ? err.message : err
    );
    throw err;
  }
}

function signPayload(customerId: string, expiry: number, secret: string): string {
  return createHmac("sha256", secret)
    .update(`customer-session.${customerId}.${expiry}`, "utf8")
    .digest("hex");
}

/** Create a fresh signed session token for a customer.
 *  ttlSeconds defaults to the 30-day session; pass the short TTL
 *  for a login without "remember me". The expiry is baked into
 *  the token, so a short token cannot outlive its own lifetime
 *  even if the cookie somehow survives. */
export function createCustomerSessionToken(
  customerId: string,
  secret: string,
  ttlSeconds: number = CUSTOMER_SESSION_TTL_SECONDS
): string {
  const expiry = Math.floor(Date.now() / 1000) + ttlSeconds;
  return `v1.${customerId}.${expiry}.${signPayload(customerId, expiry, secret)}`;
}

/** Validate a token; returns the customer id, or null when invalid. */
export function verifyCustomerSessionToken(token: string, secret: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return null;
  const customerId = parts[1];
  const expiry = Number(parts[2]);
  if (!customerId || !Number.isFinite(expiry) || expiry <= Date.now() / 1000) {
    return null;
  }
  const expected = signPayload(customerId, expiry, secret);
  const a = Buffer.from(parts[3], "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && timingSafeEqual(a, b) ? customerId : null;
}

/**
 * Cookie options for the customer session. maxAge defaults to the
 * 30-day session; pass null for a browser-session cookie (no
 * maxAge — deleted when the browser closes), used for a login
 * without "remember me". The token's own short expiry still
 * bounds such a session to 24 hours server-side.
 */
export function customerCookieOptions(
  maxAge: number | null = CUSTOMER_SESSION_TTL_SECONDS
): {
  httpOnly: boolean;
  sameSite: "lax";
  secure: boolean;
  path: string;
  maxAge?: number;
} {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(maxAge === null ? {} : { maxAge }),
  };
}
