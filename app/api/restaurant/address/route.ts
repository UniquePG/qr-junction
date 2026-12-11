import { NextResponse } from "next/server";
import { getDbUserIdFromRequest } from "@/lib/authHelper";
import { lookupIndiaPin } from "@/lib/address/indiaPin";

export const dynamic = "force-dynamic";

const HEADERS = {
  Accept: "application/json",
  "User-Agent": "QRJunction/1.0",
};

function clean(value: string | null | undefined) {
  return (value || "").replace(/\s+/g, " ").trim();
}

async function readJson(url: string, init?: RequestInit) {
  const response = await fetch(url, {
    ...init,
    headers: { ...HEADERS, ...(init?.headers || {}) },
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Lookup failed (${response.status})`);
  return response.json();
}

async function lookupPin(pin: string) {
  const result = await lookupIndiaPin(pin);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ success: true, ...result.data });
}

async function lookupStates(country: string) {
  if (!country || country.length > 80) {
    return NextResponse.json({ error: "Choose a country." }, { status: 400 });
  }
  const payload = await readJson("https://countriesnow.space/api/v0.1/countries/states", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ country }),
  });
  const rows = Array.isArray(payload?.data?.states) ? payload.data.states : [];
  const states = rows
    .map((row: { name?: string }) => clean(row?.name))
    .filter(Boolean)
    .sort((a: string, b: string) => a.localeCompare(b));
  return NextResponse.json({ success: true, states });
}

async function lookupCities(country: string, state: string) {
  if (!country || !state) {
    return NextResponse.json({ success: true, cities: [] });
  }
  const payload = await readJson("https://countriesnow.space/api/v0.1/countries/state/cities", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ country, state }),
  });
  const cities = (Array.isArray(payload?.data) ? payload.data : [])
    .map((city: unknown) => clean(typeof city === "string" ? city : ""))
    .filter(Boolean)
    .sort((a: string, b: string) => a.localeCompare(b));
  return NextResponse.json({ success: true, cities });
}

export async function GET(request: Request) {
  // Signed-in users only — no restaurant required (onboarding needs PIN lookup first).
  const userId = await getDbUserIdFromRequest(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind");

  try {
    if (kind === "pincode") return await lookupPin(searchParams.get("pin") || "");
    if (kind === "states") return await lookupStates(searchParams.get("country") || "");
    if (kind === "cities") {
      return await lookupCities(searchParams.get("country") || "", searchParams.get("state") || "");
    }
    return NextResponse.json({ error: "Unknown lookup." }, { status: 400 });
  } catch (error) {
    console.error("Address lookup failed:", error);
    return NextResponse.json(
      { error: "Place lookup is unavailable right now. Type the address instead." },
      { status: 502 },
    );
  }
}
