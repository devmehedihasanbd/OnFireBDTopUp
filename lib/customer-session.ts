/* ------------------------------------------------------------------ */
/*  Current-customer lookup (server-only: reads the session cookie).   */
/*  Kept separate from lib/orders.ts so client components can import   */
/*  the formatting helpers without pulling in `next/headers`.          */
/* ------------------------------------------------------------------ */

import { cookies } from "next/headers";
import { getDb } from "./db";
import {
  CUSTOMER_COOKIE_NAME,
  getSessionSecret,
  verifyCustomerSessionToken,
} from "./customer-auth";
import type { Customer } from "@prisma/client";

/** The logged-in customer for this request, or null for guests. */
export async function getCurrentCustomer(): Promise<Customer | null> {
  const db = getDb();
  if (!db) return null;
  try {
    const jar = await cookies();
    const token = jar.get(CUSTOMER_COOKIE_NAME)?.value;
    if (!token) return null;
    const secret = await getSessionSecret(db);
    const customerId = verifyCustomerSessionToken(token, secret);
    if (!customerId) return null;
    return await db.customer.findUnique({ where: { id: customerId } });
  } catch {
    return null;
  }
}
