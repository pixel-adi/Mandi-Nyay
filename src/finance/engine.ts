import Decimal from "decimal.js";
import type {
  ReconciliationBreakdown,
  ReconciliationInput,
  WeightUnit,
} from "./types";

Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

const UNIT_TO_KG: Record<WeightUnit, Decimal> = {
  kg: new Decimal(1),
  quintal: new Decimal(100),
  tonne: new Decimal(1000),
};

export function toKg(value: Decimal.Value, unit: WeightUnit): Decimal {
  return new Decimal(value).mul(UNIT_TO_KG[unit]);
}

export function ratePerKg(rate: Decimal.Value, rateUnit: WeightUnit): Decimal {
  return new Decimal(rate).div(UNIT_TO_KG[rateUnit]);
}

function formatMoney(val: Decimal): string {
  return val.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2);
}

/**
 * Deterministic, authoritative financial reconciliation engine using decimal.js.
 * Prevents double-deduction of quantities already reflected in netWeight,
 * never invents missing deductions, and returns explicit outcomes.
 */
export function reconcileSale(input: ReconciliationInput): ReconciliationBreakdown {
  const warnings: string[] = [];
  const missingFields: string[] = [];

  if (input.hasSourceConflict) {
    return {
      outcome: "SOURCE_CONFLICT",
      grossAmount: "0.00",
      quantityDeductionAmount: "0.00",
      monetaryDeductionAmount: "0.00",
      expectedPayment: "0.00",
      totalReceived: "0.00",
      pendingPromisedAmount: "0.00",
      difference: "0.00",
      effectiveWeightKg: "0.00",
      warnings: input.conflictDetails ?? ["Conflicting values between farmer and receipt."],
      missingFields,
    };
  }

  if (input.items.length === 0) {
    missingFields.push("crop_item");
  }

  let totalGrossAmount = new Decimal(0);
  let totalEffectiveWeightKg = new Decimal(0);
  let totalWeightBeforeNetDiffKg = new Decimal(0);
  let weightedRatePerKgSum = new Decimal(0);
  let anyNetWeightUsed = false;

  for (const item of input.items) {
    const hasGross = item.grossWeight !== undefined && new Decimal(item.grossWeight).gt(0);
    const hasNet = item.netWeight !== undefined && new Decimal(item.netWeight).gt(0);

    if (!hasGross && !hasNet) {
      missingFields.push("weight");
      continue;
    }

    const rateVal = new Decimal(item.ratePerUnit || 0);
    if (rateVal.lte(0)) {
      missingFields.push("rate");
      continue;
    }

    const adjVal = new Decimal(item.rateAdjustmentPerUnit || 0);
    const effectiveRatePerUnit = Decimal.max(0, rateVal.plus(adjVal));
    const itemRatePerKg = ratePerKg(effectiveRatePerUnit, item.rateUnit);

    const grossKg = hasGross ? toKg(item.grossWeight!, item.weightUnit) : new Decimal(0);
    const netKg = hasNet ? toKg(item.netWeight!, item.weightUnit) : new Decimal(0);

    // If both gross and net are provided, netWeight governs payable crop weight
    const baseKg = hasNet ? netKg : grossKg;
    if (hasNet) {
      anyNetWeightUsed = true;
    }

    if (hasGross && hasNet && netKg.gt(grossKg)) {
      warnings.push("Net weight exceeds gross weight; please verify.");
    }

    totalGrossAmount = totalGrossAmount.plus(
      (hasGross ? grossKg : netKg).mul(itemRatePerKg)
    );
    totalEffectiveWeightKg = totalEffectiveWeightKg.plus(baseKg);
    totalWeightBeforeNetDiffKg = totalWeightBeforeNetDiffKg.plus(
      hasGross ? grossKg : netKg
    );
    weightedRatePerKgSum = weightedRatePerKgSum.plus(baseKg.mul(itemRatePerKg));
  }

  if (missingFields.length > 0) {
    return {
      outcome: "MISSING_INFORMATION",
      grossAmount: formatMoney(totalGrossAmount),
      quantityDeductionAmount: "0.00",
      monetaryDeductionAmount: "0.00",
      expectedPayment: "0.00",
      totalReceived: "0.00",
      pendingPromisedAmount: "0.00",
      difference: "0.00",
      effectiveWeightKg: totalEffectiveWeightKg.toFixed(2),
      warnings,
      missingFields,
    };
  }

  const avgRatePerKg = totalEffectiveWeightKg.gt(0)
    ? weightedRatePerKgSum.div(totalEffectiveWeightKg)
    : new Decimal(0);

  // Quantity deductions: if netWeight was already used, guard against double deduction
  let quantityDeductionAmount = new Decimal(0);
  if (anyNetWeightUsed) {
    // Gross - Net weight difference is already reflected in netWeight
    const implicitNetDiffKg = Decimal.max(
      0,
      totalWeightBeforeNetDiffKg.minus(totalEffectiveWeightKg)
    );
    quantityDeductionAmount = quantityDeductionAmount.plus(
      implicitNetDiffKg.mul(avgRatePerKg)
    );
  }

  let monetaryDeductionAmount = new Decimal(0);

  for (const ded of input.deductions) {
    const val = new Decimal(ded.amountOrQty || 0);
    if (val.lte(0)) continue;

    if (ded.kind === "quantity") {
      if (ded.alreadyReflectedInNetWeight || anyNetWeightUsed) {
        warnings.push(
          `Quantity deduction "${ded.label}" skipped to prevent double deduction with net weight.`
        );
        continue;
      }
      const dedKg = toKg(val, ded.unit ?? "kg");
      totalEffectiveWeightKg = Decimal.max(0, totalEffectiveWeightKg.minus(dedKg));
      quantityDeductionAmount = quantityDeductionAmount.plus(dedKg.mul(avgRatePerKg));
    } else {
      monetaryDeductionAmount = monetaryDeductionAmount.plus(val);
    }
  }

  const expectedPayment = Decimal.max(
    0,
    totalGrossAmount.minus(quantityDeductionAmount).minus(monetaryDeductionAmount)
  );

  let totalReceived = new Decimal(0);
  let pendingPromisedAmount = new Decimal(0);

  for (const pay of input.payments) {
    const amt = new Decimal(pay.amount || 0);
    if (amt.lte(0)) continue;
    if (pay.isPendingPromise) {
      pendingPromisedAmount = pendingPromisedAmount.plus(amt);
    } else {
      totalReceived = totalReceived.plus(amt);
    }
  }

  const difference = expectedPayment.minus(totalReceived);
  const tolerance = new Decimal("1.00");

  let outcome: ReconciliationBreakdown["outcome"];
  if (difference.abs().lte(tolerance)) {
    outcome = "MATCHED";
  } else if (difference.lt(0)) {
    outcome = "HIGHER_PAYMENT";
  } else if (pendingPromisedAmount.gt(0) && difference.lte(pendingPromisedAmount.plus(tolerance))) {
    outcome = "PARTIALLY_PAID";
  } else {
    outcome = "UNEXPLAINED_SHORTFALL";
  }

  return {
    outcome,
    grossAmount: formatMoney(totalGrossAmount),
    quantityDeductionAmount: formatMoney(quantityDeductionAmount),
    monetaryDeductionAmount: formatMoney(monetaryDeductionAmount),
    expectedPayment: formatMoney(expectedPayment),
    totalReceived: formatMoney(totalReceived),
    pendingPromisedAmount: formatMoney(pendingPromisedAmount),
    difference: formatMoney(difference),
    effectiveWeightKg: totalEffectiveWeightKg.toFixed(2),
    warnings,
    missingFields,
  };
}
