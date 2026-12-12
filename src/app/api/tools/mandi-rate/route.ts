import { NextRequest, NextResponse } from "next/server";
import { isSupportedLocale } from "@/lib/i18n/dictionaries";
import { fetchAgmarknetWithCache } from "@/lib/rates/agmarknet-cache";
import {
  findMandiById,
  getDefaultMandiForLocale,
  matchBenchmarkRateForCrop,
  MSP_FLOOR_PRICES,
} from "@/lib/rates/mandi-rates";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

/**
 * Sarvam Cloud Agent Tool: GET /api/tools/mandi-rate?crop=Wheat&mandi=indore&locale=hi
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const crop = searchParams.get("crop")?.trim() || "Wheat";
  const mandiParam = searchParams.get("mandi");
  const localeParam = searchParams.get("locale");
  const locale =
    localeParam && isSupportedLocale(localeParam) ? localeParam : "hi";

  const mandi = findMandiById(mandiParam) ?? getDefaultMandiForLocale(locale);
  const bench = matchBenchmarkRateForCrop(crop, mandi.id);
  const commodity = bench?.commodity ?? crop;

  let modalPrice = bench?.modalPrice ?? 2450;
  let minPrice = bench?.minPrice ?? modalPrice - 100;
  let maxPrice = bench?.maxPrice ?? modalPrice + 100;
  let source: "live_agmarknet" | "benchmark" = "benchmark";

  const agmarknet = await fetchAgmarknetWithCache({
    state: mandi.state,
    commodity,
    limit: 5,
    timeoutMs: 2500,
  });

  const first = agmarknet?.records?.[0];
  const m = Number(first?.modal_price);
  if (Number.isFinite(m) && m > 0) {
    modalPrice = m;
    const mn = Number(first?.min_price);
    const mx = Number(first?.max_price);
    if (Number.isFinite(mn) && mn > 0) minPrice = mn;
    if (Number.isFinite(mx) && mx > 0) maxPrice = mx;
    source = "live_agmarknet";
  }

  const mspFloor = MSP_FLOOR_PRICES[commodity] || bench?.mspFloor || undefined;
  const spokenSummary = mspFloor
    ? `Today in ${mandi.name}, ${commodity} modal rate is ₹${modalPrice} per quintal (range ₹${minPrice}–₹${maxPrice}), and Government MSP is ₹${mspFloor} per quintal.`
    : `Today in ${mandi.name}, ${commodity} modal rate is ₹${modalPrice} per quintal (range ₹${minPrice}–₹${maxPrice}).`;

  return NextResponse.json(
    {
      mandiName: mandi.name,
      state: mandi.state,
      commodity,
      modalPricePerQuintal: modalPrice,
      minPricePerQuintal: minPrice,
      maxPricePerQuintal: maxPrice,
      mspFloor: mspFloor ?? null,
      source,
      spokenSummary,
    },
    { headers: CORS_HEADERS }
  );
}
