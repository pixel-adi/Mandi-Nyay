import type { Locale } from "@/lib/i18n/dictionaries";

export interface MandiLocation {
  id: string;
  name: string;
  state: string;
  district: string;
  lat: number;
  lng: number;
  defaultLocale: Locale;
}

export interface MandiCropRate {
  commodity: string;
  displayName: string;
  variety: string;
  modalPrice: number;
  minPrice: number;
  maxPrice: number;
  mspFloor?: number;
  trendDelta: number;
  unit: string;
  arrivalDate: string;
}

export interface MandiRatesResponse {
  mandi: MandiLocation;
  source: "live_agmarknet" | "benchmark";
  updatedAt: string;
  rates: MandiCropRate[];
  distanceKm?: number;
}

export const APMC_MANDIS: MandiLocation[] = [
  {
    id: "indore",
    name: "Indore APMC",
    state: "Madhya Pradesh",
    district: "Indore",
    lat: 22.7196,
    lng: 75.8577,
    defaultLocale: "hi",
  },
  {
    id: "sehore",
    name: "Sehore Mandi",
    state: "Madhya Pradesh",
    district: "Sehore",
    lat: 23.2032,
    lng: 77.0844,
    defaultLocale: "hi",
  },
  {
    id: "lasalgaon",
    name: "Lasalgaon APMC",
    state: "Maharashtra",
    district: "Nashik",
    lat: 20.1466,
    lng: 74.2256,
    defaultLocale: "mr",
  },
  {
    id: "pune",
    name: "Pune Gultekdi APMC",
    state: "Maharashtra",
    district: "Pune",
    lat: 18.5008,
    lng: 73.8732,
    defaultLocale: "mr",
  },
  {
    id: "hubballi",
    name: "Hubballi APMC",
    state: "Karnataka",
    district: "Dharwad",
    lat: 15.3647,
    lng: 75.124,
    defaultLocale: "kn",
  },
  {
    id: "bengaluru",
    name: "Yeshwanthpur APMC",
    state: "Karnataka",
    district: "Bengaluru",
    lat: 13.0285,
    lng: 77.5404,
    defaultLocale: "kn",
  },
  {
    id: "madurai",
    name: "Madurai Market",
    state: "Tamil Nadu",
    district: "Madurai",
    lat: 9.9252,
    lng: 78.1198,
    defaultLocale: "ta",
  },
  {
    id: "erode",
    name: "Erode Turmeric Mandi",
    state: "Tamil Nadu",
    district: "Erode",
    lat: 11.341,
    lng: 77.7172,
    defaultLocale: "ta",
  },
  {
    id: "thrissur",
    name: "Thrissur Market",
    state: "Kerala",
    district: "Thrissur",
    lat: 10.5276,
    lng: 76.2144,
    defaultLocale: "ml",
  },
  {
    id: "burdwan",
    name: "Burdwan APMC",
    state: "West Bengal",
    district: "Purba Bardhaman",
    lat: 23.2324,
    lng: 87.8615,
    defaultLocale: "bn",
  },
];

export const MSP_FLOOR_PRICES: Record<string, number> = {
  Wheat: 2425,
  Soybean: 4892,
  Chana: 5650,
  Paddy: 2300,
  Mustard: 5950,
  Cotton: 7121,
  Groundnut: 6783,
  Turmeric: 0,
};

const BENCHMARK_RATES_BY_MANDI: Record<string, MandiCropRate[]> = {
  indore: [
    {
      commodity: "Wheat",
      displayName: "Wheat (गेहूँ)",
      variety: "Lokwan",
      modalPrice: 2460,
      minPrice: 2380,
      maxPrice: 2560,
      mspFloor: 2425,
      trendDelta: 35,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Soybean",
      displayName: "Soybean (सोयाबीन)",
      variety: "Yellow",
      modalPrice: 4380,
      minPrice: 4150,
      maxPrice: 4520,
      mspFloor: 4892,
      trendDelta: 40,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Onion",
      displayName: "Onion (प्याज)",
      variety: "Nasik Red",
      modalPrice: 1620,
      minPrice: 1350,
      maxPrice: 1850,
      trendDelta: -30,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Chana",
      displayName: "Chana (चना)",
      variety: "Desi",
      modalPrice: 5790,
      minPrice: 5520,
      maxPrice: 5980,
      mspFloor: 5650,
      trendDelta: 55,
      unit: "quintal",
      arrivalDate: "Today",
    },
  ],
  lasalgaon: [
    {
      commodity: "Onion",
      displayName: "Onion (कांदा)",
      variety: "Red",
      modalPrice: 1740,
      minPrice: 1420,
      maxPrice: 1980,
      trendDelta: 65,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Soybean",
      displayName: "Soybean (सोयाबीन)",
      variety: "Yellow",
      modalPrice: 4410,
      minPrice: 4200,
      maxPrice: 4580,
      mspFloor: 4892,
      trendDelta: 25,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Wheat",
      displayName: "Wheat (गहू)",
      variety: "Sharbati",
      modalPrice: 2540,
      minPrice: 2410,
      maxPrice: 2680,
      mspFloor: 2425,
      trendDelta: 20,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Chana",
      displayName: "Chana (हरभरा)",
      variety: "Desi",
      modalPrice: 5720,
      minPrice: 5490,
      maxPrice: 5910,
      mspFloor: 5650,
      trendDelta: -15,
      unit: "quintal",
      arrivalDate: "Today",
    },
  ],
  hubballi: [
    {
      commodity: "Onion",
      displayName: "Onion (ಈರುಳ್ಳಿ)",
      variety: "Telagi",
      modalPrice: 1690,
      minPrice: 1380,
      maxPrice: 1900,
      trendDelta: 45,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Cotton",
      displayName: "Cotton (ಹತ್ತಿ)",
      variety: "Bunny",
      modalPrice: 7180,
      minPrice: 6850,
      maxPrice: 7420,
      mspFloor: 7121,
      trendDelta: 80,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Groundnut",
      displayName: "Groundnut (ಶೇಂಗಾ)",
      variety: "Bold",
      modalPrice: 6620,
      minPrice: 6300,
      maxPrice: 6910,
      mspFloor: 6783,
      trendDelta: 30,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Paddy",
      displayName: "Paddy (ಭತ್ತ)",
      variety: "Sona Masuri",
      modalPrice: 2390,
      minPrice: 2260,
      maxPrice: 2510,
      mspFloor: 2300,
      trendDelta: 15,
      unit: "quintal",
      arrivalDate: "Today",
    },
  ],
  madurai: [
    {
      commodity: "Paddy",
      displayName: "Paddy (நெல்)",
      variety: "Ponni",
      modalPrice: 2380,
      minPrice: 2240,
      maxPrice: 2520,
      mspFloor: 2300,
      trendDelta: 25,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Onion",
      displayName: "Small Onion (சின்ன வெங்காயம்)",
      variety: "Country",
      modalPrice: 3450,
      minPrice: 2900,
      maxPrice: 3900,
      trendDelta: 110,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Turmeric",
      displayName: "Turmeric (மஞ்சள்)",
      variety: "Finger",
      modalPrice: 13800,
      minPrice: 12600,
      maxPrice: 14900,
      trendDelta: 150,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Groundnut",
      displayName: "Groundnut (நிலக்கடலை)",
      variety: "Pods",
      modalPrice: 6740,
      minPrice: 6400,
      maxPrice: 7020,
      mspFloor: 6783,
      trendDelta: -20,
      unit: "quintal",
      arrivalDate: "Today",
    },
  ],
  thrissur: [
    {
      commodity: "Paddy",
      displayName: "Paddy (നെല്ല്)",
      variety: "Jyothi",
      modalPrice: 2440,
      minPrice: 2310,
      maxPrice: 2580,
      mspFloor: 2300,
      trendDelta: 20,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Coconut",
      displayName: "Coconut (തേങ്ങ)",
      variety: "Mature",
      modalPrice: 3650,
      minPrice: 3400,
      maxPrice: 3920,
      trendDelta: 75,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Banana",
      displayName: "Nendran Banana (നേന്ത്രപ്പഴം)",
      variety: "Grade A",
      modalPrice: 4850,
      minPrice: 4400,
      maxPrice: 5200,
      trendDelta: 90,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Black Pepper",
      displayName: "Black Pepper (കുരുമുളക്)",
      variety: "Garbled",
      modalPrice: 64200,
      minPrice: 62500,
      maxPrice: 65800,
      trendDelta: 300,
      unit: "quintal",
      arrivalDate: "Today",
    },
  ],
  burdwan: [
    {
      commodity: "Paddy",
      displayName: "Paddy (ধান)",
      variety: "Swarna",
      modalPrice: 2320,
      minPrice: 2190,
      maxPrice: 2450,
      mspFloor: 2300,
      trendDelta: 15,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Potato",
      displayName: "Potato (আলু)",
      variety: "Jyoti",
      modalPrice: 1480,
      minPrice: 1290,
      maxPrice: 1650,
      trendDelta: 40,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Mustard",
      displayName: "Mustard (সরিষা)",
      variety: "Yellow",
      modalPrice: 5980,
      minPrice: 5750,
      maxPrice: 6150,
      mspFloor: 5950,
      trendDelta: 60,
      unit: "quintal",
      arrivalDate: "Today",
    },
    {
      commodity: "Onion",
      displayName: "Onion (পেঁয়াজ)",
      variety: "Red",
      modalPrice: 1710,
      minPrice: 1520,
      maxPrice: 1920,
      trendDelta: -20,
      unit: "quintal",
      arrivalDate: "Today",
    },
  ],
};

export function getDefaultMandiForLocale(locale: Locale): MandiLocation {
  const match = APMC_MANDIS.find((m) => m.defaultLocale === locale);
  return match ?? APMC_MANDIS[0];
}

export function inferLocaleFromState(state: string): Locale {
  if (/maharashtra/i.test(state)) return "mr";
  if (/karnataka/i.test(state)) return "kn";
  if (/tamil|puducherry/i.test(state)) return "ta";
  if (/kerala/i.test(state)) return "ml";
  if (/bengal/i.test(state)) return "bn";
  return "hi";
}

export function buildDynamicPincodeMandi(
  district: string,
  state: string
): MandiLocation {
  const cleanDistrict = district.trim() || state.trim() || "Local";
  const cleanState = state.trim() || "India";
  return {
    id: `pin:${encodeURIComponent(cleanDistrict)}|${encodeURIComponent(cleanState)}`,
    name: `${cleanDistrict} APMC`,
    state: cleanState,
    district: cleanDistrict,
    lat: 0,
    lng: 0,
    defaultLocale: inferLocaleFromState(cleanState),
  };
}

export function findMandiById(id: string | null | undefined): MandiLocation | undefined {
  if (!id) return undefined;
  const staticMatch = APMC_MANDIS.find((m) => m.id === id);
  if (staticMatch) return staticMatch;

  if (id.startsWith("pin:")) {
    const raw = id.slice(4);
    const [rawDistrict, rawState] = raw.split("|");
    if (rawDistrict && rawState) {
      const district = decodeURIComponent(rawDistrict);
      const state = decodeURIComponent(rawState);
      return {
        id,
        name: `${district} APMC`,
        state,
        district,
        lat: 0,
        lng: 0,
        defaultLocale: inferLocaleFromState(state),
      };
    }
  }
  return undefined;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function findNearestMandi(
  lat: number,
  lng: number
): { mandi: MandiLocation; distanceKm: number } {
  let best = APMC_MANDIS[0];
  let bestDist = Number.POSITIVE_INFINITY;

  for (const m of APMC_MANDIS) {
    const dLat = toRad(m.lat - lat);
    const dLng = toRad(m.lng - lng);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat)) * Math.cos(toRad(m.lat)) * Math.sin(dLng / 2) ** 2;
    const dist = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    if (dist < bestDist) {
      bestDist = dist;
      best = m;
    }
  }

  return { mandi: best, distanceKm: Math.round(bestDist) };
}

export function getBenchmarkRatesForMandi(mandiId: string): MandiCropRate[] {
  if (BENCHMARK_RATES_BY_MANDI[mandiId]) {
    return BENCHMARK_RATES_BY_MANDI[mandiId];
  }
  const mandi = findMandiById(mandiId);
  if (mandi) {
    const fallbackByLocale = APMC_MANDIS.find(
      (m) => m.defaultLocale === mandi.defaultLocale && BENCHMARK_RATES_BY_MANDI[m.id]
    );
    if (fallbackByLocale) {
      return BENCHMARK_RATES_BY_MANDI[fallbackByLocale.id];
    }
  }
  return BENCHMARK_RATES_BY_MANDI.indore;
}

export function matchBenchmarkRateForCrop(
  cropName: string,
  mandiId = "indore"
): MandiCropRate | undefined {
  const normalized = cropName.toLowerCase();
  const rates = getBenchmarkRatesForMandi(mandiId);
  const direct = rates.find(
    (r) =>
      normalized.includes(r.commodity.toLowerCase()) ||
      r.displayName.toLowerCase().includes(normalized)
  );
  if (direct) return direct;

  // Fallback across all benchmarks
  for (const list of Object.values(BENCHMARK_RATES_BY_MANDI)) {
    const found = list.find(
      (r) =>
        normalized.includes(r.commodity.toLowerCase()) ||
        (normalized.includes("गेह") && r.commodity === "Wheat") ||
        (normalized.includes("प्याज") && r.commodity === "Onion") ||
        (normalized.includes("सोया") && r.commodity === "Soybean") ||
        (normalized.includes("चना") && r.commodity === "Chana") ||
        (normalized.includes("धान") && r.commodity === "Paddy")
    );
    if (found) return found;
  }
  return undefined;
}

export type RateHealthTier = "good" | "okayish" | "low";

export function getRateHealthTier(
  userRate: number,
  modalPrice: number,
  mspFloor?: number
): {
  tier: RateHealthTier;
  bgClass: string;
  textClass: string;
  pillClass: string;
} {
  if (userRate >= modalPrice) {
    return {
      tier: "good",
      bgClass: "bg-[#E7F4E4]",
      textClass: "text-[#1E4D36]",
      pillClass: "bg-[#CFE9C9] text-[#1E4D36]",
    };
  }
  const withinFivePct = userRate >= modalPrice * 0.95;
  const aboveMsp = mspFloor !== undefined && mspFloor > 0 && userRate >= mspFloor;
  if (withinFivePct || aboveMsp) {
    return {
      tier: "okayish",
      bgClass: "bg-[#FEF5DC]",
      textClass: "text-[#7A5110]",
      pillClass: "bg-[#F9E3A6] text-[#6E470C]",
    };
  }
  return {
    tier: "low",
    bgClass: "bg-[#FCECE9]",
    textClass: "text-[#9C2F24]",
    pillClass: "bg-[#F7D2CC] text-[#9C2F24]",
  };
}
