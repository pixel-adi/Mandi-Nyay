import type {
  ReconciliationBreakdown,
  ReconciliationOutcome,
} from "@/finance/types";

export interface SavedSaleRecord {
  id: string;
  cropName: string;
  createdAt: string;
  weightLabel?: string;
  rateLabel?: string;
  receiptSource?: "voice" | "receipt" | "manual";
  voiceChatId?: string;
  breakdown: ReconciliationBreakdown;
  source: "local-trial" | "supabase";
}

export type HistoryPeriodFilter = "all" | "today" | "7d" | "30d";
export type HistoryOutcomeFilter = "ALL" | ReconciliationOutcome;

export interface HistoryFilterOptions {
  query?: string;
  outcome?: HistoryOutcomeFilter;
  period?: HistoryPeriodFilter;
  nowMs?: number;
}

const STORAGE_KEY = "mandi_nyay_saved_sales_v1";

export function loadLocalSales(): SavedSaleRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedSaleRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalSale(record: SavedSaleRecord): SavedSaleRecord[] {
  const existing = loadLocalSales();
  // Idempotent by id
  const filtered = existing.filter((item) => item.id !== record.id);
  const next = [record, ...filtered];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function deleteLocalSale(id: string): SavedSaleRecord[] {
  const existing = loadLocalSales();
  const next = existing.filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function clearLocalSales(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function filterSavedSales(
  sales: SavedSaleRecord[],
  options: HistoryFilterOptions
): SavedSaleRecord[] {
  const q = options.query?.trim().toLowerCase() ?? "";
  const outcome = options.outcome ?? "ALL";
  const period = options.period ?? "all";

  return sales.filter((item) => {
    if (q && !item.cropName.toLowerCase().includes(q)) {
      return false;
    }

    if (outcome !== "ALL" && item.breakdown.outcome !== outcome) {
      return false;
    }

    if (period !== "all") {
      const nowMs = options.nowMs ?? Date.now();
      const createdMs = new Date(item.createdAt).getTime();
      if (Number.isNaN(createdMs)) return false;

      if (period === "today") {
        const nowDate = new Date(nowMs);
        const startOfDay = new Date(
          nowDate.getFullYear(),
          nowDate.getMonth(),
          nowDate.getDate()
        ).getTime();
        if (createdMs < startOfDay) return false;
      } else if (period === "7d") {
        if (nowMs - createdMs > 7 * 24 * 60 * 60 * 1000) return false;
      } else if (period === "30d") {
        if (nowMs - createdMs > 30 * 24 * 60 * 60 * 1000) return false;
      }
    }

    return true;
  });
}
