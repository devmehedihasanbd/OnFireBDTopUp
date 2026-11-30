/* ------------------------------------------------------------------ */
/*  Order helpers: order numbers, formatting, status labels.           */
/*                                                                     */
/*  Client-safe: no `next/headers` here. The session lookup lives in   */
/*  lib/customer-session.ts (server-only).                              */
/* ------------------------------------------------------------------ */

/** Human-friendly order number, e.g. OF-7K2Q9X1M. */
export function newOrderNumber(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 8; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `OF-${suffix}`;
}

export function formatTaka(amount: number): string {
  return `৳${amount.toLocaleString("en-IN")}`;
}

export function formatDateTime(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: "অপেক্ষমাণ",
  COMPLETED: "সম্পন্ন",
  CANCELLED: "বাতিল",
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  PENDING: "অপেক্ষমাণ",
  PAID: "পরিশোধিত",
  FAILED: "ব্যর্থ",
};
