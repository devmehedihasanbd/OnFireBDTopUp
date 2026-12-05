import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

/**
 * Mask a Free Fire UID for public display: first 2 + last 2
 * characters only, e.g. 123456789 → "12*****89". Short values
 * (≤ 4 chars) are fully masked. The buyer can still recognise
 * their own UID; nobody else learns the full one.
 */
export function maskPlayerUid(uid: string | null): string | null {
  if (!uid) return null;
  if (uid.length <= 4) return "****";
  return `${uid.slice(0, 2)}${"*".repeat(uid.length - 4)}${uid.slice(-2)}`;
}

/** Public order lookup by order number.
 *  The response carries NO delivery email (dropped — the track page
 *  must not hand out the buyer's email to anyone with the order
 *  number) and only a masked UID. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const orderNumber = (url.searchParams.get("order") ?? "").trim().toUpperCase();
  if (!orderNumber) {
    return NextResponse.json({ error: "অর্ডার নম্বর দিন।" }, { status: 400 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { error: "ডাটাবেস এখনো সংযুক্ত হয়নি — পরে আবার চেষ্টা করুন।" },
      { status: 503 }
    );
  }

  const order = await db.topUpOrder.findUnique({
    where: { orderNumber },
    select: {
      orderNumber: true,
      packageName: true,
      price: true,
      quantity: true,
      playerUid: true,
      paymentMethod: true,
      status: true,
      paymentStatus: true,
      createdAt: true,
      updatedAt: true,
      package: { select: { category: true } },
    },
  });
  if (!order) {
    return NextResponse.json({ error: "এই নম্বরের কোনো অর্ডার পাওয়া যায়নি।" }, { status: 404 });
  }
  return NextResponse.json({
    ok: true,
    order: {
      ...order,
      // Masked, never the full UID; the delivery email is not returned at all.
      playerUid: maskPlayerUid(order.playerUid),
    },
  });
}
