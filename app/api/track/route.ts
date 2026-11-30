import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

/** Public order lookup by order number (no personal data exposed). */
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
      deliveryEmail: true,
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
  return NextResponse.json({ ok: true, order });
}
