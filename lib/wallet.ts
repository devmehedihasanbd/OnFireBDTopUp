/* ------------------------------------------------------------------ */
/*  Wallet balance — WalletBalance row + Transaction audit trail.      */
/*                                                                     */
/*  The balance used to be a derived sum of COMPLETED Transaction     */
/*  rows with no row to lock, so two concurrent wallet orders could   */
/*  both pass the balance check and overdraw. The WalletBalance row   */
/*  (one per customer, backfilled from COMPLETED transactions in      */
/*  migration 0007) is the concurrency guard:                         */
/*                                                                     */
/*  - Wallet payment: conditional decrement                            */
/*    `updateMany({ where: { customerId, balance: { gte: total } },   */
/*    data: { balance: { decrement: total } } })` — a single atomic   */
/*    statement, so it holds even if the surrounding $transaction     */
/*    is not truly one transaction (see the Neon caveat below).       */
/*  - Add-Funds confirm / wallet-cancel refund: conditional increment */
/*    (upsert + increment).                                           */
/*                                                                     */
/*  WRITE PATHS THAT MUST KEEP WalletBalance IN SYNC (the Transaction */
/*  rows remain the audit trail — if a new path ever writes a         */
/*  COMPLETED Transaction, it must adjust WalletBalance too):         */
/*    1. app/api/orders/route.ts — wallet payment (decrement).        */
/*    2. lib/admin-actions.ts updateTransactionStatus — Add-Funds     */
/*       confirm (+amount) / un-confirm (−amount).                    */
/*    3. lib/admin-actions.ts updateOrderStatus — wallet-cancel       */
/*       refund (+price).                                             */
/*                                                                     */
/*  NEON-HTTP-TRANSACTION CAVEAT (honest note): whether Prisma's      */
/*  interactive $transaction truly executes as ONE database           */
/*  transaction over the Neon HTTP adapter (@prisma/adapter-neon)     */
/*  is UNVERIFIED in this codebase — do not claim otherwise. The      */
/*  money-safety here therefore rests on single-statement atomic     */
/*  updates (conditional decrement / increment), which PostgreSQL     */
/*  guarantees per statement regardless of transaction semantics;    */
/*  the $transaction wrapper is defence in depth, not the sole       */
/*  guarantee. Verify end-to-end on the isolated test DB with        */
/*  concurrent wallet orders before promoting.                        */
/* ------------------------------------------------------------------ */

import type { Prisma, PrismaClient } from "@prisma/client";

/** Wallet balance in whole taka (BDT); 0 when the customer has no funds. */
export async function getWalletBalance(
  db: PrismaClient,
  customerId: string
): Promise<number> {
  try {
    // Fast path: the WalletBalance row (kept in sync by the three
    // write paths listed above).
    const row = await db.walletBalance.findUnique({
      where: { customerId },
      select: { balance: true },
    });
    if (row) return row.balance;
    // No row yet (e.g. migration 0007 not applied, or a customer
    // with no completed transactions): fall back to the derived
    // sum so the balance is still correct.
    const total = await db.transaction.aggregate({
      _sum: { amount: true },
      where: { customerId, status: "COMPLETED" },
    });
    return total._sum.amount ?? 0;
  } catch {
    return 0;
  }
}

/**
 * Conditionally decrement a customer's WalletBalance by `amount`
 * inside a transaction. Returns true when the decrement applied
 * (balance was sufficient), false when the balance was too low.
 * Callers must create the matching negative COMPLETED Transaction
 * row in the SAME transaction so ledger and balance stay in sync.
 */
export async function decrementWalletBalance(
  tx: Prisma.TransactionClient,
  customerId: string,
  amount: number
): Promise<boolean> {
  const res = await tx.walletBalance.updateMany({
    where: { customerId, balance: { gte: amount } },
    data: { balance: { decrement: amount } },
  });
  return res.count === 1;
}

/**
 * Add `amount` to a customer's WalletBalance inside a transaction
 * (creates the row when the customer has none yet). Callers must
 * create / update the matching COMPLETED Transaction row in the
 * SAME transaction.
 */
export async function incrementWalletBalance(
  tx: Prisma.TransactionClient,
  customerId: string,
  amount: number
): Promise<void> {
  await tx.walletBalance.upsert({
    where: { customerId },
    update: { balance: { increment: amount } },
    create: { customerId, balance: amount },
  });
}
