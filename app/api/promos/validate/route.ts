import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { validatePromoCode } from "@/lib/promos";

/** Validate a coupon code before checkout (the order route
 *  re-validates it server-side — this endpoint only previews the
 *  discount for the form). */
export async function POST(req: Request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { error: "ডাটাবেস এখনো সংযুক্ত হয়নি — পরে আবার চেষ্টা করুন।" },
      { status: 503 }
    );
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "ভুল তথ্য পাঠানো হয়েছে।" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  const code = typeof b.code === "string" ? b.code : "";
  const total = Number(b.total) || 0;
  const check = await validatePromoCode(db, code, total);
  if (!check.ok) {
    return NextResponse.json({ ok: false, error: check.error }, { status: 400 });
  }
  return NextResponse.json({
    ok: true,
    code: check.code,
    discountPercent: check.discountPercent,
    discount: check.discount,
    total: total - check.discount,
  });
}
