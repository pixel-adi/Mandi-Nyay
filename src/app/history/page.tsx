"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { Trash2, Plus, History as HistoryIcon } from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { Card, CardContent } from "@/components/ui/card";
import {
  deleteLocalSale,
  loadLocalSales,
  type SavedSaleRecord,
} from "@/db/local-history";
import { cn } from "@/lib/cn";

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

function formatINR(value: string): string {
  const num = Number(value);
  if (Number.isNaN(num)) return `₹${value}`;
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function HistoryPage() {
  const sales = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const handleDelete = (id: string) => {
    deleteLocalSale(id);
    window.dispatchEvent(new Event(HISTORY_EVENT));
  };

  return (
    <MobileShell title="Transaction History">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-[var(--mn-dark-text)]">
              Saved Records
            </h1>
            <p className="text-xs text-[var(--mn-muted-text)]">
              Local Trial Mode — private on this device
            </p>
          </div>
          <Link
            href="/review"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--mn-primary)] px-3 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Hisaab</span>
          </Link>
        </div>

        {sales.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--mn-soft-green)] text-[var(--mn-primary)]">
                <HistoryIcon className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold text-[var(--mn-dark-text)]">
                No saved crop sales yet
              </p>
              <p className="text-xs text-[var(--mn-muted-text)]">
                Calculate a sale in Review & Confirm and tap Save Record to keep
                a copy here.
              </p>
              <Link
                href="/review"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--mn-soft-green)] px-4 py-2 text-xs font-semibold text-[var(--mn-primary)]"
              >
                Try 25 Quintal Wheat Demo
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {sales.map((item) => {
              const isShortfall =
                item.breakdown.outcome === "UNEXPLAINED_SHORTFALL" ||
                item.breakdown.outcome === "SOURCE_CONFLICT";
              return (
                <Card key={item.id}>
                  <CardContent className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[var(--mn-dark-text)]">
                          {item.cropName}
                        </p>
                        <p className="text-[11px] text-[var(--mn-muted-text)]">
                          {new Date(item.createdAt).toLocaleString("en-IN")}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Delete record"
                        onClick={() => handleDelete(item.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--mn-danger)] hover:bg-[var(--mn-danger-soft)] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 font-semibold",
                          isShortfall
                            ? "bg-[var(--mn-danger-soft)] text-[var(--mn-danger)]"
                            : "bg-[var(--mn-soft-green)] text-[var(--mn-primary)]"
                        )}
                      >
                        {item.breakdown.outcome.replace(/_/g, " ")}
                      </span>
                      <span className="font-semibold text-[var(--mn-dark-text)]">
                        Expected {formatINR(item.breakdown.expectedPayment)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-[var(--mn-border)] pt-2 text-xs text-[var(--mn-muted-text)]">
                      <span>
                        Received: {formatINR(item.breakdown.totalReceived)}
                      </span>
                      <span className="font-semibold text-[var(--mn-dark-text)]">
                        Diff: {formatINR(item.breakdown.difference)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </MobileShell>
  );
}
