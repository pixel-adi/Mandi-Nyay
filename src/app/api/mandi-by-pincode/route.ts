import { NextRequest, NextResponse } from "next/server";
import { APMC_MANDIS, buildDynamicPincodeMandi } from "@/lib/rates/mandi-rates";

function resolveStateFromPincodePrefix(pincode: string): { state: string; district: string } {
  const prefix = Number(pincode.slice(0, 2));
  if (prefix === 11) return { state: "Delhi", district: "North Delhi" };
  if (prefix >= 12 && prefix <= 13) return { state: "Haryana", district: "Karnal" };
  if (prefix >= 14 && prefix <= 16) return { state: "Punjab", district: "Ludhiana" };
  if (prefix >= 20 && prefix <= 23) return { state: "Uttar Pradesh", district: "Lucknow" };
  if (prefix >= 24 && prefix <= 26) return { state: "Uttar Pradesh", district: "Bareilly" };
  if (prefix >= 27 && prefix <= 28) return { state: "Uttar Pradesh", district: "Gorakhpur" };
  if (prefix >= 30 && prefix <= 34) return { state: "Rajasthan", district: "Jaipur" };
  if (prefix >= 36 && prefix <= 39) return { state: "Gujarat", district: "Rajkot" };
  if (prefix >= 40 && prefix <= 44) return { state: "Maharashtra", district: "Nashik" };
  if (prefix >= 45 && prefix <= 48) return { state: "Madhya Pradesh", district: "Indore" };
  if (prefix >= 50 && prefix <= 53) return { state: "Telangana", district: "Hyderabad" };
  if (prefix >= 56 && prefix <= 59) return { state: "Karnataka", district: "Bengaluru" };
  if (prefix >= 60 && prefix <= 64) return { state: "Tamil Nadu", district: "Madurai" };
  if (prefix >= 67 && prefix <= 69) return { state: "Kerala", district: "Thrissur" };
  if (prefix >= 70 && prefix <= 74) return { state: "West Bengal", district: "Purba Bardhaman" };
  return { state: "Madhya Pradesh", district: "Indore" };
}

function matchMandiForRegion(district: string, state: string) {
  const byDistrict = APMC_MANDIS.find(
    (m) => m.district.toLowerCase() === district.toLowerCase()
  );
  if (byDistrict) return byDistrict;

  if (district.trim() && state.trim()) {
    return buildDynamicPincodeMandi(district, state);
  }

  const byState = APMC_MANDIS.find(
    (m) => m.state.toLowerCase() === state.toLowerCase()
  );
  if (byState) return byState;

  // Regional fallback for states not directly in APMC_MANDIS
  if (/delhi|punjab|haryana|uttar pradesh|uttarakhand|madhya/i.test(state)) {
    return APMC_MANDIS.find((m) => m.id === "indore") ?? APMC_MANDIS[0];
  }
  if (/maharashtra|gujarat|goa|rajasthan/i.test(state)) {
    return APMC_MANDIS.find((m) => m.id === "lasalgaon") ?? APMC_MANDIS[0];
  }
  if (/karnataka|telangana|andhra/i.test(state)) {
    return APMC_MANDIS.find((m) => m.id === "bengaluru") ?? APMC_MANDIS[0];
  }
  if (/tamil|puducherry/i.test(state)) {
    return APMC_MANDIS.find((m) => m.id === "madurai") ?? APMC_MANDIS[0];
  }
  if (/kerala/i.test(state)) {
    return APMC_MANDIS.find((m) => m.id === "thrissur") ?? APMC_MANDIS[0];
  }
  if (/bengal|odisha|bihar|jharkhand|assam/i.test(state)) {
    return APMC_MANDIS.find((m) => m.id === "burdwan") ?? APMC_MANDIS[0];
  }
  return APMC_MANDIS[0];
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const pincode = (searchParams.get("pincode") ?? "").replace(/\D/g, "");
  if (pincode.length !== 6) {
    return NextResponse.json({ error: "Enter a 6-digit Indian pincode." }, { status: 400 });
  }

  let district = "";
  let state = "";
  let postOffice = "";

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(2500),
    });
    if (res.ok) {
      const json = (await res.json()) as Array<{
        PostOffice?: Array<{ District?: string; State?: string; Name?: string }>;
      }>;
      const office = json?.[0]?.PostOffice?.[0];
      if (office?.State) {
        district = office.District ?? "";
        state = office.State;
        postOffice = office.Name ?? "";
      }
    }
  } catch {
    // Fall back cleanly to deterministic Indian pincode prefix table below
  }

  if (!state) {
    const fallback = resolveStateFromPincodePrefix(pincode);
    state = fallback.state;
    district = fallback.district;
  }

  const matchedMandi = matchMandiForRegion(district, state);

  return NextResponse.json({
    pincode,
    postOffice,
    district,
    state,
    mandi: matchedMandi,
  });
}
