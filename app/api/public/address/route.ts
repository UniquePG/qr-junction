import { NextResponse } from "next/server";
import { lookupIndiaPin } from "@/lib/address/indiaPin";

export const dynamic = "force-dynamic";

/** Guest-safe India PIN → city/district/state lookup for delivery checkout. */
export async function GET(request: Request) {
  const pin = new URL(request.url).searchParams.get("pin") || "";
  const result = await lookupIndiaPin(pin.trim());
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ success: true, ...result.data });
}
