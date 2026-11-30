import { NextRequest, NextResponse } from "next/server";
import { isSupportedLocale } from "@/lib/i18n/dictionaries";
import {
  findMandiById,
  getDefaultMandiForLocale,
  matchBenchmarkRateForCrop,
  MSP_FLOOR_PRICES,
} from "@/lib/rates/mandi-rates";

const AGMARKNET_RESOURCE_URL =
  "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070";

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

  const apiKey = process.env.DATA_GOV_API_KEY;
  let modalPrice = bench?.modalPrice ?? 2450;
  let minPrice = bench?.minPrice ?? modalPrice - 100;
  let maxPrice = bench?.maxPrice ?? modalPrice + 100;
  let source: "live_agmarknet" | "benchmark" = "benchmark";

  if (apiKey) {
    try {
      const url = new URL(AGMARKNET_RESOURCE_URL);
      url.searchParams.set("api-key", apiKey);
      url.searchParams.set("format", "json");
      url.searchParams.set("limit", "5");
      url.searchParams.set("filters[state]", mandi.state);
      url.searchParams.set("filters[commodity]", commodity);

      const res = await fetch(url.toString(), {
        next: { revalidate: 1800 },
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          records?: Array<{
            modal_price?: string | number;
            min_price?: string | number;
            max_price?: string | number;
          }>;
        };
        const first = json.records?.[0];
        const m = Number(first?.modal_price);
        if (Number.isFinite(m) && m > 0) {
          modalPrice = m;
          const mn = Number(first?.min_price);
          const mx = Number(first?.max_price);
          if (Number.isFinite(mn) && mn > 0) minPrice = mn;
          if (Number.isFinite(mx) && mx > 0) maxPrice = mx;
          source = "live_agmarknet";
        }
      }
    } catch {
      // Fall back cleanly to benchmark rates
    }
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
