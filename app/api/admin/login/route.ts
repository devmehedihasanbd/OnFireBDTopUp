import { NextResponse } from "next/server";
import {
  verifyAdminPassword,
  createAdminSessionToken,
  adminCookieOptions,
} from "@/lib/admin-auth";

/** Admin login: check ADMIN_PASSWORD, set the session cookie. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "ভুল তথ্য পাঠানো হয়েছে।" }, { status: 400 });
  }
  const password = (body as Record<string, unknown>).password;
  if (typeof password !== "string" || !verifyAdminPassword(password)) {
    return NextResponse.json({ error: "পাসওয়ার্ড ভুল হয়েছে।" }, { status: 401 });
  }
  const token = createAdminSessionToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set("onfire_admin", token, adminCookieOptions());
  return res;
}
