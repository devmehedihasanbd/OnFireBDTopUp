import { NextResponse } from "next/server";

/** Log the customer out (clear the session cookie). */
export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("onfire_customer", "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
