/* ------------------------------------------------------------------ */
/*  Wallet balance — derived from the existing data, nothing invented.  */
/*                                                                     */
/*  Orders are paid manually (bKash/Nagad/Rocket + transaction ID)     */
/*  and never deduct from the wallet, so the balance is simply the     */
/*  sum of the customer's CONFIRMED (admin-approved) Add Funds         */
/*  transactions. Pending or rejected requests add nothing.            */
/* ------------------------------------------------------------------ */

import type { PrismaClient } from "@prisma/client";

/** Wallet balance in whole taka (BDT); 0 when the customer has no funds. */
export async function getWalletBalance(
  db: PrismaClient,
  customerId: string
): Promise<number> {
  try {
    const total = await db.transaction.aggregate({
      _sum: { amount: true },
      where: { customerId, status: "COMPLETED" },
    });
    return total._sum.amount ?? 0;
  } catch {
    return 0;
  }
}
