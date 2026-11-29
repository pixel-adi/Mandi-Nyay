import type { ReconciliationBreakdown } from "@/finance/types";

export interface SavedSaleRecord {
  id: string;
  cropName: string;
  createdAt: string;
  breakdown: ReconciliationBreakdown;
  source: "local-trial" | "supabase";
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
