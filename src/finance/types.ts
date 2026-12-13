export type WeightUnit = "kg" | "quintal" | "tonne";

export type ReconciliationOutcome =
  | "MATCHED"
  | "UNEXPLAINED_SHORTFALL"
  | "PARTIALLY_PAID"
  | "HIGHER_PAYMENT"
  | "MISSING_INFORMATION"
  | "SOURCE_CONFLICT";

export interface CropLineItemInput {
  cropName: string;
  grade?: string;
  grossWeight?: string;
  netWeight?: string;
  weightUnit: WeightUnit;
  ratePerUnit: string;
  rateUnit: WeightUnit;
  rateAdjustmentPerUnit?: string;
}

export interface DeductionInput {
  id: string;
  label: string;
  kind: "quantity" | "transport" | "mandi_fee" | "commission" | "labour" | "other";
  amountOrQty: string;
  unit?: WeightUnit;
  /**
   * True when this quantity deduction is already reflected in netWeight.
   * Prevents double-deducting the same weight.
   */
  alreadyReflectedInNetWeight?: boolean;
}

export interface PaymentInput {
  id: string;
  amount: string;
  mode: "cash" | "upi" | "bank" | "advance";
  isPendingPromise?: boolean;
}

export interface ReconciliationInput {
  items: CropLineItemInput[];
  deductions: DeductionInput[];
  payments: PaymentInput[];
  hasSourceConflict?: boolean;
  conflictDetails?: string[];
}

export type ExtendedMandiUnit = WeightUnit | "mann" | "bori" | "moota";

export interface ApmcAlert {
  code: "EXCESS_WEIGHT_CUT" | "UNUSUAL_FARMER_COMMISSION" | "EXCESS_HAMMALI";
  severity: "warning" | "critical";
  message: string;
  amountInvolved?: string;
}

export interface ReconciliationBreakdown {
  outcome: ReconciliationOutcome;
  grossAmount: string;
  quantityDeductionAmount: string;
  monetaryDeductionAmount: string;
  expectedPayment: string;
  netSettlementAmount?: string; // Unclamped (can be negative, e.g. "-1.00" when charges exceed gross)
  isNegativeSettlement?: boolean;
  totalReceived: string;
  pendingPromisedAmount: string;
  difference: string; // expectedPayment - totalReceived (positive = shortfall, negative = overpayment)
  effectiveWeightKg: string;
  weightCutPct?: number;
  apmcAlerts?: ApmcAlert[];
  warnings: string[];
  missingFields: string[];
}
