"use client";

import { useSyncExternalStore } from "react";
import { loadLocalSales, type SavedSaleRecord } from "./local-history";

const HISTORY_EVENT = "mandi-nyay-history-change";
const EMPTY_SALES: SavedSaleRecord[] = [];
let cachedRaw: string | null = null;
let cachedParsed: SavedSaleRecord[] = EMPTY_SALES;

function getSnapshot(): SavedSaleRecord[] {
  if (typeof window === "undefined") return EMPTY_SALES;
  try {
    const raw = window.localStorage.getItem("mandi_nyay_saved_sales_v1");
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    cachedParsed = loadLocalSales();
    return cachedParsed;
  } catch {
    return EMPTY_SALES;
  }
}

function getServerSnapshot(): SavedSaleRecord[] {
  return EMPTY_SALES;
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(HISTORY_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(HISTORY_EVENT, handler);
  };
}

export function useLocalSales(): SavedSaleRecord[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
