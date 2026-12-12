const AGMARKNET_RESOURCE_URL =
  "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070";

export interface AgmarknetRecord {
  commodity?: string;
  variety?: string;
  arrival_date?: string;
  min_price?: string | number;
  max_price?: string | number;
  modal_price?: string | number;
}

interface CacheEntry {
  records: AgmarknetRecord[];
  expiresAt: number;
}

const CACHE_TTL_MS = 30 * 60 * 1000;
const agmarknetCache = new Map<string, CacheEntry>();

export async function fetchAgmarknetWithCache(params: {
  state: string;
  district?: string;
  commodity?: string;
  limit?: number;
  timeoutMs?: number;
}): Promise<{ records: AgmarknetRecord[]; fromCache: boolean } | null> {
  const apiKey = process.env.DATA_GOV_API_KEY?.trim();
  if (!apiKey) return null;

  const cacheKey = `${params.state}|${params.district ?? ""}|${params.commodity ?? ""}|${params.limit ?? 10}`;
  const cached = agmarknetCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { records: cached.records, fromCache: true };
  }

  try {
    const url = new URL(AGMARKNET_RESOURCE_URL);
    url.searchParams.set("api-key", apiKey);
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", String(params.limit ?? 10));
    url.searchParams.set("filters[state]", params.state);
    if (params.district) url.searchParams.set("filters[district]", params.district);
    if (params.commodity) url.searchParams.set("filters[commodity]", params.commodity);

    const res = await fetch(url.toString(), {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(params.timeoutMs ?? 2500),
    });

    if (res.ok) {
      const json = (await res.json()) as { records?: AgmarknetRecord[] };
      if (Array.isArray(json.records) && json.records.length > 0) {
        agmarknetCache.set(cacheKey, {
          records: json.records,
          expiresAt: Date.now() + CACHE_TTL_MS,
        });
        return { records: json.records, fromCache: false };
      }
    }
  } catch {
    // Serve stale cached records if upstream times out
    if (cached) {
      return { records: cached.records, fromCache: true };
    }
  }

  return null;
}
