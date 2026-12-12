import { describe, expect, it } from "vitest";
import { convertMandiUnit, reconcileSale } from "./engine";

describe("Mandi Nyay Financial Engine (decimal.js)", () => {
  it("computes the 25 quintal wheat demo case accurately", () => {
    const result = reconcileSale({
      items: [
        {
          cropName: "Wheat",
          grossWeight: "25",
          weightUnit: "quintal",
          ratePerUnit: "2400",
          rateUnit: "quintal",
        },
      ],
      deductions: [
        {
          id: "d1",
          label: "Moisture / Kadta",
          kind: "quantity",
          amountOrQty: "100",
          unit: "kg",
        },
        {
          id: "d2",
          label: "Transport",
          kind: "transport",
          amountOrQty: "2000",
        },
      ],
      payments: [
        {
          id: "p1",
          amount: "53000",
          mode: "cash",
        },
      ],
    });

    expect(result.grossAmount).toBe("60000.00");
    expect(result.quantityDeductionAmount).toBe("2400.00");
    expect(result.monetaryDeductionAmount).toBe("2000.00");
    expect(result.expectedPayment).toBe("55600.00");
    expect(result.totalReceived).toBe("53000.00");
    expect(result.difference).toBe("2600.00");
    expect(result.outcome).toBe("UNEXPLAINED_SHORTFALL");
  });

  it("prevents double deduction when netWeight is already provided", () => {
    const result = reconcileSale({
      items: [
        {
          cropName: "Wheat",
          grossWeight: "25",
          netWeight: "24",
          weightUnit: "quintal",
          ratePerUnit: "2400",
          rateUnit: "quintal",
        },
      ],
      deductions: [
        {
          id: "d1",
          label: "100 kg kadta",
          kind: "quantity",
          amountOrQty: "100",
          unit: "kg",
        },
      ],
      payments: [{ id: "p1", amount: "57600", mode: "bank" }],
    });

    expect(result.grossAmount).toBe("60000.00");
    expect(result.quantityDeductionAmount).toBe("2400.00");
    expect(result.expectedPayment).toBe("57600.00");
    expect(result.outcome).toBe("MATCHED");
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it("handles kg/tonne unit conversions and multiple payments", () => {
    const result = reconcileSale({
      items: [
        {
          cropName: "Soybean",
          grossWeight: "1.5",
          weightUnit: "tonne", // 1500 kg = 15 quintals
          ratePerUnit: "4000",
          rateUnit: "quintal", // ₹40/kg -> ₹60,000
        },
      ],
      deductions: [],
      payments: [
        { id: "p1", amount: "10000", mode: "advance" },
        { id: "p2", amount: "30000", mode: "upi" },
        { id: "p3", amount: "20000", mode: "bank", isPendingPromise: true },
      ],
    });

    expect(result.grossAmount).toBe("60000.00");
    expect(result.totalReceived).toBe("40000.00");
    expect(result.pendingPromisedAmount).toBe("20000.00");
    expect(result.outcome).toBe("PARTIALLY_PAID");
  });

  it("detects HIGHER_PAYMENT, MISSING_INFORMATION, and SOURCE_CONFLICT", () => {
    const higher = reconcileSale({
      items: [
        {
          cropName: "Chana",
          grossWeight: "100",
          weightUnit: "kg",
          ratePerUnit: "50",
          rateUnit: "kg",
        },
      ],
      deductions: [],
      payments: [{ id: "p1", amount: "5200", mode: "cash" }],
    });
    expect(higher.outcome).toBe("HIGHER_PAYMENT");
    expect(higher.difference).toBe("-200.00");

    const missing = reconcileSale({
      items: [],
      deductions: [],
      payments: [],
    });
    expect(missing.outcome).toBe("MISSING_INFORMATION");

    const conflict = reconcileSale({
      items: [],
      deductions: [],
      payments: [],
      hasSourceConflict: true,
      conflictDetails: ["Receipt weight 24 qtl differs from 25 qtl"],
    });
    expect(conflict.outcome).toBe("SOURCE_CONFLICT");
  });

  it("flags APMC alerts for >2% weight cut, farmer commission, and excess hammali", () => {
    const result = reconcileSale({
      items: [
        {
          cropName: "Soybean",
          grossWeight: "10",
          weightUnit: "quintal",
          ratePerUnit: "4500",
          rateUnit: "quintal",
        },
      ],
      deductions: [
        { id: "d1", label: "Kadta", kind: "quantity", amountOrQty: "40", unit: "kg" }, // 4%
        { id: "d2", label: "Arhat Commission", kind: "commission", amountOrQty: "900" },
        { id: "d3", label: "Hammali", kind: "labour", amountOrQty: "800" }, // norm 250
      ],
      payments: [{ id: "p1", amount: "40000", mode: "cash" }],
    });

    expect(result.weightCutPct).toBe(4);
    expect(result.apmcAlerts?.map((a) => a.code)).toEqual([
      "EXCESS_WEIGHT_CUT",
      "UNUSUAL_FARMER_COMMISSION",
      "EXCESS_HAMMALI",
    ]);
  });

  it("converts regional mandi units accurately", () => {
    expect(convertMandiUnit(40, "mann", "kg")).toBe("1600");
    expect(convertMandiUnit(40, "mann", "quintal")).toBe("16");
    expect(convertMandiUnit(10, "bori", "kg")).toBe("500");
    expect(convertMandiUnit(4, "moota", "quintal")).toBe("3");
  });
});
