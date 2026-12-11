export type IndiaPinLookup = {
  city: string;
  district: string;
  state: string;
  country: string;
  localities: string[];
};

type PostOffice = {
  Name?: string;
  BranchType?: string;
  Block?: string;
  District?: string;
  State?: string;
  Country?: string;
};

const HEADERS = {
  Accept: "application/json",
  "User-Agent": "QRJunction/1.0",
};

function clean(value: string | null | undefined) {
  return (value || "").replace(/\s+/g, " ").trim();
}

function pickCity(offices: PostOffice[]) {
  const head = offices.find(
    (office) => /head post office/i.test(office.BranchType || "") && clean(office.Name),
  );
  if (head) return clean(head.Name);
  const block = offices
    .map((office) => clean(office.Block))
    .find((value) => value && value.toUpperCase() !== "NA");
  if (block) return block;
  return clean(offices[0]?.District);
}

export function isIndiaPin(pin: string) {
  return /^\d{6}$/.test(pin);
}

export async function lookupIndiaPin(pin: string): Promise<
  | { ok: true; data: IndiaPinLookup }
  | { ok: false; status: 400 | 404 | 502; error: string }
> {
  if (!isIndiaPin(pin)) {
    return { ok: false, status: 400, error: "Enter a 6-digit PIN code." };
  }

  try {
    const response = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
      headers: HEADERS,
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!response.ok) {
      return {
        ok: false,
        status: 502,
        error: "Place lookup is unavailable right now. Type the address instead.",
      };
    }
    const payload = await response.json();
    const row = Array.isArray(payload) ? payload[0] : null;
    const offices = Array.isArray(row?.PostOffice) ? (row.PostOffice as PostOffice[]) : [];
    if (row?.Status !== "Success" || offices.length === 0) {
      return { ok: false, status: 404, error: "No post office found for this PIN code." };
    }

    const city = pickCity(offices);
    const district = clean(offices[0]?.District);
    const state = clean(offices[0]?.State);
    const localities = [...new Set(offices.map((office) => clean(office.Name)).filter(Boolean))]
      .filter((name) => name.toLowerCase() !== city.toLowerCase())
      .sort((a, b) => a.localeCompare(b));

    return {
      ok: true,
      data: {
        city,
        district,
        state,
        country: clean(offices[0]?.Country) || "India",
        localities,
      },
    };
  } catch {
    return {
      ok: false,
      status: 502,
      error: "Place lookup is unavailable right now. Type the address instead.",
    };
  }
}
