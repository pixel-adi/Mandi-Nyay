import { NextRequest, NextResponse } from "next/server";
import { isSupportedLocale } from "@/lib/i18n/dictionaries";
import { fetchAgmarknetWithCache } from "@/lib/rates/agmarknet-cache";
import {
  findMandiById,
  findNearestMandi,
  getBenchmarkRatesForMandi,
  getDefaultMandiForLocale,
  MSP_FLOOR_PRICES,
  type MandiCropRate,
  type MandiRatesResponse,
} from "@/lib/rates/mandi-rates";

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

  let liveRates: MandiCropRate[] | null = null;
  let agmarknet = await fetchAgmarknetWithCache({
    state: mandi.state,
    district: mandi.district,
    limit: 15,
    timeoutMs: 2500,
  });

  if ((!agmarknet || agmarknet.records.length === 0) && mandi.id.startsWith("pin:")) {
    agmarknet = await fetchAgmarknetWithCache({
      state: mandi.state,
      limit: 15,
      timeoutMs: 2000,
    });
  }

  if (agmarknet && agmarknet.records.length > 0) {
    const seen = new Set<string>();
    const mapped: MandiCropRate[] = [];

    for (const rec of agmarknet.records) {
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

  const payload: MandiRatesResponse = {
    mandi,
    source: liveRates ? "live_agmarknet" : "benchmark",
    updatedAt: new Date().toISOString(),
    rates: liveRates ?? getBenchmarkRatesForMandi(mandi.id),
    distanceKm,
  };

  return NextResponse.json(payload);
}
