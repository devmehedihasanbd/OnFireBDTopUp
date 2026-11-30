import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/customer-session";
import { getDb } from "@/lib/db";

/**
 * Customer profile picture (avatar) — set or remove.
 *
 * The picture is stored as a URL string on the Customer row
 * (avatarImage): either a browser-compressed image data-URL uploaded
 * from the account page, or — in future — a Facebook/Google profile
 * photo URL, which plugs in here without a schema change.
 * No social login is built yet (that needs the owner's own Google
 * Cloud + Meta OAuth apps).
 */

const MAX_DATA_URL_CHARS = 400_000; // ~300 KB image after compression

function isValidImageDataUrl(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= MAX_DATA_URL_CHARS &&
    /^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/.test(value)
  );
}

/** Set the logged-in customer's profile picture. */
export async function POST(req: Request) {
  const customer = await getCurrentCustomer();
  if (!customer) {
    return NextResponse.json({ ok: false, error: "not_logged_in" }, { status: 401 });
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json({ ok: false, error: "no_db" }, { status: 503 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
  const image = (body as { image?: unknown })?.image;
  if (!isValidImageDataUrl(image)) {
    return NextResponse.json({ ok: false, error: "bad_image" }, { status: 400 });
  }
  try {
    await db.customer.update({
      where: { id: customer.id },
      data: { avatarImage: image },
    });
    return NextResponse.json({ ok: true, avatarImage: image });
  } catch {
    return NextResponse.json({ ok: false, error: "save_failed" }, { status: 500 });
  }
}

/** Remove the logged-in customer's profile picture. */
export async function DELETE() {
  const customer = await getCurrentCustomer();
  if (!customer) {
    return NextResponse.json({ ok: false, error: "not_logged_in" }, { status: 401 });
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json({ ok: false, error: "no_db" }, { status: 503 });
  }
  try {
    await db.customer.update({
      where: { id: customer.id },
      data: { avatarImage: null },
    });
    return NextResponse.json({ ok: true, avatarImage: null });
  } catch {
    return NextResponse.json({ ok: false, error: "save_failed" }, { status: 500 });
  }
}
