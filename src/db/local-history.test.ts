import { describe, expect, it } from "vitest";
import { filterSavedSales, type SavedSaleRecord } from "./local-history";

const NOW = new Date("2026-11-30T12:00:00.000Z").getTime();

const SAMPLE_SALES: SavedSaleRecord[] = [
  {
    id: "s1",
    cropName: "Wheat (गेहूँ)",
    createdAt: "2026-11-30T09:00:00.000Z", // Today
    source: "local-trial",
    breakdown: {
      outcome: "UNEXPLAINED_SHORTFALL",
      grossAmount: "60000.00",
      quantityDeductionAmount: "2400.00",
      monetaryDeductionAmount: "2000.00",
      expectedPayment: "55600.00",
      totalReceived: "53000.00",
      pendingPromisedAmount: "0.00",
      difference: "2600.00",
      effectiveWeightKg: "2400.00",
      warnings: [],
      missingFields: [],
    },
  },
  {
    id: "s2",
    cropName: "Soybean (सोयाबीन)",
    createdAt: "2026-11-25T09:00:00.000Z", // 5 days ago
    source: "local-trial",
    breakdown: {
      outcome: "MATCHED",
      grossAmount: "42000.00",
      quantityDeductionAmount: "0.00",
      monetaryDeductionAmount: "0.00",
      expectedPayment: "42000.00",
      totalReceived: "42000.00",
      pendingPromisedAmount: "0.00",
      difference: "0.00",
      effectiveWeightKg: "1000.00",
      warnings: [],
      missingFields: [],
    },
  },
  {
    id: "s3",
    cropName: "Onion (प्याज)",
    createdAt: "2026-10-15T09:00:00.000Z", // > 30 days ago
    source: "local-trial",
    breakdown: {
      outcome: "PARTIALLY_PAID",
      grossAmount: "20000.00",
      quantityDeductionAmount: "0.00",
      monetaryDeductionAmount: "0.00",
      expectedPayment: "20000.00",
      totalReceived: "10000.00",
      pendingPromisedAmount: "10000.00",
      difference: "10000.00",
      effectiveWeightKg: "1000.00",
      warnings: [],
      missingFields: [],
    },
  },
];

describe("filterSavedSales", () => {
  it("filters by crop query (English and Devanagari)", () => {
    expect(filterSavedSales(SAMPLE_SALES, { query: "गेहूँ" })).toHaveLength(1);
    expect(filterSavedSales(SAMPLE_SALES, { query: "soybean" })).toHaveLength(1);
  });

  it("filters by outcome", () => {
    expect(
      filterSavedSales(SAMPLE_SALES, { outcome: "UNEXPLAINED_SHORTFALL" })
    ).toHaveLength(1);
    expect(
      filterSavedSales(SAMPLE_SALES, { outcome: "MATCHED" })
    ).toHaveLength(1);
  });

  it("filters by date period", () => {
    expect(
      filterSavedSales(SAMPLE_SALES, { period: "today", nowMs: NOW })
    ).toHaveLength(1);
    expect(
      filterSavedSales(SAMPLE_SALES, { period: "7d", nowMs: NOW })
    ).toHaveLength(2);
    expect(
      filterSavedSales(SAMPLE_SALES, { period: "all", nowMs: NOW })
    ).toHaveLength(3);
  });
});
