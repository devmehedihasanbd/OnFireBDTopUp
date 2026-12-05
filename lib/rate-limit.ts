/* ------------------------------------------------------------------ */
/*  Rate limiting — DB-backed attempt counting.                        */
/*                                                                     */
/*  DESIGN CHOICE: Vercel serverless has no shared memory, so         */
/*  per-IP / per-account counters cannot live in a Map — a cold       */
/*  start or a second instance would forget them. Attempts are        */
/*  therefore counted in the RateLimitAttempt table (migration 0007): */
/*  count failures for a key inside a sliding window; at the limit    */
/*  the key is locked out until the window slides past. The count     */
/*  itself is a single SELECT, so it works even if Prisma's           */
/*  interactive $transaction does not run as one true transaction     */
/*  over the Neon HTTP adapter (see the caveat in lib/wallet.ts).     */
/*  This is a throttle, not a distributed lock: under heavy           */
/*  concurrency two requests can both pass just under the limit —     */
/*  acceptable for login/order spam, not for money movement (money    */
/*  uses conditional single-statement updates instead).               */
/* ------------------------------------------------------------------ */

import type { PrismaClient } from "@prisma/client";

/** Client IP from x-forwarded-for (first entry — the original client
 *  behind Vercel's proxy), or "unknown" when absent. */
export function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  return "unknown";
}

/** True when `key` has hit `maxAttempts` inside the last
 *  `windowMinutes` minutes. Never throws — on DB error it fails
 *  OPEN (a limiter outage must not lock every user out). */
export async function isRateLimited(
  db: PrismaClient,
  key: string,
  maxAttempts: number,
  windowMinutes = 15
): Promise<boolean> {
  try {
    const since = new Date(Date.now() - windowMinutes * 60_000);
    const count = await db.rateLimitAttempt.count({
      where: { key, createdAt: { gte: since } },
    });
    return count >= maxAttempts;
  } catch {
    return false;
  }
}

/** Record one (failed / throttled) attempt for `key`, pruning rows
 *  older than 24h at the same time. Never throws. */
export async function recordRateLimitAttempt(
  db: PrismaClient,
  key: string
): Promise<void> {
  try {
    await db.rateLimitAttempt.create({ data: { key } });
    await db.rateLimitAttempt.deleteMany({
      where: { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60_000) } },
    });
  } catch {
    // Rate-limit bookkeeping must never break the request itself.
  }
}

/**
 * Generic throttle for high-volume endpoints: returns true (and
 * records the attempt) when the caller is still under the limit,
 * false when the limit for this key/window is already reached.
 * Never throws — on DB error it fails open.
 */
export async function checkThrottle(
  db: PrismaClient,
  key: string,
  maxAttempts: number,
  windowMinutes = 10
): Promise<boolean> {
  try {
    if (await isRateLimited(db, key, maxAttempts, windowMinutes)) {
      return false;
    }
    await recordRateLimitAttempt(db, key);
    return true;
  } catch {
    return true;
  }
}
