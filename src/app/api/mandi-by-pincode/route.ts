import { NextRequest, NextResponse } from "next/server";
import { APMC_MANDIS } from "@/lib/rates/mandi-rates";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const pincode = (searchParams.get("pincode") ?? "").replace(/\D/g, "");
  if (pincode.length !== 6) {
    return NextResponse.json({ error: "Enter a 6-digit Indian pincode." }, { status: 400 });
  }

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) {
      return NextResponse.json({ error: "Pincode lookup unavailable." }, { status: 502 });
    }
    const json = (await res.json()) as Array<{
      Status?: string;
      PostOffice?: Array<{ District?: string; State?: string; Name?: string }>;
    }>;
    const office = json?.[0]?.PostOffice?.[0];
    if (!office?.State) {
      return NextResponse.json({ error: "Pincode not found." }, { status: 404 });
    }

    const district = office.District ?? "";
    const state = office.State ?? "";
    const matchedMandi =
      APMC_MANDIS.find(
        (m) =>
          m.district.toLowerCase() === district.toLowerCase() ||
          m.state.toLowerCase() === state.toLowerCase()
      ) ?? APMC_MANDIS[0];

    return NextResponse.json({
      pincode,
      postOffice: office.Name ?? "",
      district,
      state,
      mandi: matchedMandi,
    });
  } catch {
    return NextResponse.json({ error: "Pincode lookup timed out." }, { status: 504 });
  }
}
