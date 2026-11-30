import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/customer-session";

/** The logged-in customer, or null. */
export async function GET() {
  const customer = await getCurrentCustomer();
  if (!customer) return NextResponse.json({ customer: null });
  return NextResponse.json({
    customer: {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      avatarImage: customer.avatarImage,
    },
  });
}
