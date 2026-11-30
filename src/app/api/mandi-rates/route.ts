import { NextRequest, NextResponse } from "next/server";
import { isSupportedLocale } from "@/lib/i18n/dictionaries";
import {
  findMandiById,
  findNearestMandi,
  getBenchmarkRatesForMandi,
  getDefaultMandiForLocale,
  MSP_FLOOR_PRICES,
  type MandiCropRate,
  type MandiRatesResponse,
} from "@/lib/rates/mandi-rates";

const AGMARKNET_RESOURCE_URL =
  "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070";

interface AgmarknetRecord {
  commodity?: string;
  variety?: string;
  arrival_date?: string;
  min_price?: string | number;
  max_price?: string | number;
  modal_price?: string | number;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mandiParam = searchParams.get("mandi");
  const localeParam = searchParams.get("locale");
  const latParam = searchParams.get("lat");
  const lngParam = searchParams.get("lng");

  const locale =
    localeParam && isSupportedLocale(localeParam) ? localeParam : "hi";
  let mandi = findMandiById(mandiParam) ?? getDefaultMandiForLocale(locale);
  let distanceKm: number | undefined;

  if (latParam && lngParam) {
    const lat = Number(latParam);
    const lng = Number(lngParam);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      const nearest = findNearestMandi(lat, lng);
      mandi = nearest.mandi;
      distanceKm = nearest.distanceKm;
    }
  }

  const apiKey = process.env.DATA_GOV_API_KEY;
  let liveRates: MandiCropRate[] | null = null;

  if (apiKey) {
    try {
      const url = new URL(AGMARKNET_RESOURCE_URL);
      url.searchParams.set("api-key", apiKey);
      url.searchParams.set("format", "json");
      url.searchParams.set("limit", "15");
      url.searchParams.set("filters[state]", mandi.state);
      url.searchParams.set("filters[district]", mandi.district);

      const res = await fetch(url.toString(), {
        next: { revalidate: 1800 },
        signal: AbortSignal.timeout(3500),
      });

      if (res.ok) {
        const json = (await res.json()) as {
          records?: AgmarknetRecord[];
          error?: string;
        };

        if (Array.isArray(json.records) && json.records.length > 0) {
          const seen = new Set<string>();
          const mapped: MandiCropRate[] = [];

          for (const rec of json.records) {
            const commodity = rec.commodity?.trim();
            const modal = Number(rec.modal_price);
            const min = Number(rec.min_price);
            const max = Number(rec.max_price);

            if (!commodity || !Number.isFinite(modal) || modal <= 0) continue;
            if (seen.has(commodity)) continue;
            seen.add(commodity);

            mapped.push({
              commodity,
              displayName: commodity,
              variety: rec.variety?.trim() || "Standard",
              modalPrice: modal,
              minPrice: Number.isFinite(min) && min > 0 ? min : modal,
              maxPrice: Number.isFinite(max) && max > 0 ? max : modal,
              mspFloor: MSP_FLOOR_PRICES[commodity] || undefined,
              trendDelta: 0,
              unit: "quintal",
              arrivalDate: rec.arrival_date || "Today",
            });

            if (mapped.length >= 8) break;
          }

          if (mapped.length > 0) {
            liveRates = mapped;
          }
        }
      }
    } catch {
      // Fallback smoothly to benchmark Agmarknet rates below
    }
  }

  const payload: MandiRatesResponse = {
    mandi,
    source: liveRates ? "live_agmarknet" : "benchmark",
    updatedAt: new Date().toISOString(),
    rates: liveRates ?? getBenchmarkRatesForMandi(mandi.id),
    distanceKm,
  };

  return NextResponse.json(payload);
}
