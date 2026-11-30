import { NextResponse } from "next/server";
import { getActivePackages } from "@/lib/packages";

/** Public list of active top-up packages. */
export async function GET() {
  const packs = await getActivePackages();
  return NextResponse.json({ ok: true, packages: packs });
}
