import Decimal from "decimal.js";
import type {
  ApmcAlert,
  ExtendedMandiUnit,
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

export const EXTENDED_UNIT_TO_KG: Record<ExtendedMandiUnit, Decimal> = {
  kg: new Decimal(1),
  quintal: new Decimal(100),
  tonne: new Decimal(1000),
  mann: new Decimal(40),
  bori: new Decimal(50),
  moota: new Decimal(75),
};

export function computeBreakEvenMandiRate(params: {
  localTakeHome: Decimal.Value;
  alternativeCosts: Decimal.Value;
  alternativePayableKg: Decimal.Value;
}): string | null {
  const payableKg = new Decimal(params.alternativePayableKg || 0);
  if (payableKg.lte(0)) return null;
  const requiredNet = new Decimal(params.localTakeHome || 0).plus(
    new Decimal(params.alternativeCosts || 0)
  );
  return requiredNet
    .mul(100)
    .div(payableKg)
    .toDecimalPlaces(2, Decimal.ROUND_UP)
    .toFixed(2);
}

export function convertMandiUnit(
  value: Decimal.Value,
  fromUnit: ExtendedMandiUnit,
  toUnit: ExtendedMandiUnit
): string {
  const kg = new Decimal(value).mul(EXTENDED_UNIT_TO_KG[fromUnit]);
  return kg.div(EXTENDED_UNIT_TO_KG[toUnit]).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toString();
}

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

  const rawNetSettlement = totalGrossAmount
    .minus(quantityDeductionAmount)
    .minus(monetaryDeductionAmount);
  const isNegativeSettlement = rawNetSettlement.lt(0);
  const expectedPayment = Decimal.max(0, rawNetSettlement);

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

  // APMC Mandi Norm Auditing
  const apmcAlerts: ApmcAlert[] = [];
  const weightCutPct = totalGrossAmount.gt(0)
    ? Number(
        quantityDeductionAmount
          .div(totalGrossAmount)
          .mul(100)
          .toDecimalPlaces(1, Decimal.ROUND_HALF_UP)
          .toString()
      )
    : 0;

  if (weightCutPct > 2) {
    const normAllowance = totalGrossAmount.mul("0.02");
    const excessLoss = Decimal.max(0, quantityDeductionAmount.minus(normAllowance));
    apmcAlerts.push({
      code: "EXCESS_WEIGHT_CUT",
      severity: weightCutPct >= 4 ? "critical" : "warning",
      message: `Weight cut is ${weightCutPct}% (exceeds 2% mandi norm by ₹${formatMoney(excessLoss)}).`,
      amountInvolved: formatMoney(excessLoss),
    });
  }

  let totalCommission = new Decimal(0);
  let totalLabour = new Decimal(0);
  for (const ded of input.deductions) {
    const val = new Decimal(ded.amountOrQty || 0);
    if (val.lte(0)) continue;
    if (ded.kind === "commission" || /commission|arhat|आढ़त|दलाल/i.test(ded.label)) {
      totalCommission = totalCommission.plus(val);
    } else if (ded.kind === "labour" || /hammali|tulai|हम्माली|तुलाई/i.test(ded.label)) {
      totalLabour = totalLabour.plus(val);
    }
  }

  if (totalCommission.gt(0)) {
    apmcAlerts.push({
      code: "UNUSUAL_FARMER_COMMISSION",
      severity: "critical",
      message: `Commission/Arhat of ₹${formatMoney(totalCommission)} charged to farmer; APMC rules normally charge buyers.`,
      amountInvolved: formatMoney(totalCommission),
    });
  }

  const quintalsSold = totalEffectiveWeightKg.div(100);
  const hammaliNorm = quintalsSold.mul(25);
  if (totalLabour.gt(0) && quintalsSold.gt(0) && totalLabour.gt(hammaliNorm.plus(50))) {
    const excessHammali = totalLabour.minus(hammaliNorm);
    apmcAlerts.push({
      code: "EXCESS_HAMMALI",
      severity: "warning",
      message: `Hammali/weighing (₹${formatMoney(totalLabour)}) exceeds standard ₹25/quintal norm.`,
      amountInvolved: formatMoney(excessHammali),
    });
  }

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
    netSettlementAmount: formatMoney(rawNetSettlement),
    isNegativeSettlement,
    totalReceived: formatMoney(totalReceived),
    pendingPromisedAmount: formatMoney(pendingPromisedAmount),
    difference: formatMoney(difference),
    effectiveWeightKg: totalEffectiveWeightKg.toFixed(2),
    weightCutPct,
    apmcAlerts,
    warnings,
    missingFields,
  };
}
