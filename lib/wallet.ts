/* ------------------------------------------------------------------ */
/*  Wallet balance — derived from the existing data, nothing invented.  */
/*                                                                     */
/*  The balance is the sum of the customer's COMPLETED transactions:   */
/*  admin-confirmed Add Funds add money, and wallet payments for      */
/*  orders subtract it (a wallet payment is a NEGATIVE-amount          */
/*  COMPLETED Transaction with paymentMethod WALLET, created together  */
/*  with the order). Pending or rejected requests add nothing.         */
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
