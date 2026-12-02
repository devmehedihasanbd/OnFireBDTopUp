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

/** Stock line for pack cards, exactly like the reference:
 *  9246 → "✓ 9.2k avail.", 670 → "✓ 670 avail.".
 *  Returns null when out of stock (the caller shows "Out of Stock"). */
export function formatStock(stock: number): string | null {
  if (stock <= 0) return null;
  if (stock >= 1000) return `✓ ${(stock / 1000).toFixed(1)}k avail.`;
  return `✓ ${stock} avail.`;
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

/** Relative time for the Latest Orders list, like the reference
 *  ("just now", "5 min ago"). */
export function formatRelativeTime(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  const diffMs = Date.now() - date.getTime();
  if (diffMs < 60_000) return "just now";
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days > 1 ? "s" : ""} ago`;
  return formatDateTime(date);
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
