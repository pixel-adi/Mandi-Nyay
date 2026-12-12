import { z } from "zod";

export const WeightUnitSchema = z.enum(["kg", "quintal", "tonne"]);
export type WeightUnit = z.infer<typeof WeightUnitSchema>;

export const DeductionKindSchema = z.enum([
  "quantity",
  "transport",
  "mandi_fee",
  "commission",
  "labour",
  "other",
]);
export type DeductionKind = z.infer<typeof DeductionKindSchema>;

export interface DraftField<T> {
  value: T;
  confirmed: boolean;
  source: "voice" | "manual" | "receipt" | "demo";
}

export interface SaleDeductionDraft {
  id: string;
  label: string;
  kind: DeductionKind;
  amountOrQty: string;
  unit?: WeightUnit;
  confirmed: boolean;
}

export interface SalePaymentDraft {
  id: string;
  amount: string;
  mode: "cash" | "upi" | "bank" | "advance";
  confirmed: boolean;
}

export interface SaleDraft {
  id: string;
  cropName?: DraftField<string>;
  grossWeight?: DraftField<string>;
  weightUnit?: DraftField<WeightUnit>;
  ratePerUnit?: DraftField<string>;
  rateUnit?: DraftField<WeightUnit>;
  buyerName?: DraftField<string>;
  mandiName?: DraftField<string>;
  deductions: SaleDeductionDraft[];
  payments: SalePaymentDraft[];
  reconciledOutcome?: string;
  savedSaleId?: string;
  updatedAt: string;
}

export const SaleFieldNameSchema = z.enum([
  "cropName",
  "grossWeight",
  "weightUnit",
  "ratePerUnit",
  "rateUnit",
  "buyerName",
  "mandiName",
]);
export type SaleFieldName = z.infer<typeof SaleFieldNameSchema>;

export const TransactionEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("SALE_DRAFT_CREATED"),
    draftId: z.string(),
    timestamp: z.string(),
  }),
  z.object({
    type: z.literal("SALE_FIELD_UPDATED"),
    field: SaleFieldNameSchema,
    value: z.string(),
    source: z.enum(["voice", "manual", "receipt", "demo"]),
    timestamp: z.string(),
  }),
  z.object({
    type: z.literal("SALE_FIELD_CONFIRMED"),
    field: SaleFieldNameSchema,
    timestamp: z.string(),
  }),
  z.object({
    type: z.literal("SALE_DEDUCTION_ADDED"),
    deduction: z.object({
      id: z.string(),
      label: z.string(),
      kind: DeductionKindSchema,
      amountOrQty: z.string(),
      unit: WeightUnitSchema.optional(),
      confirmed: z.boolean(),
    }),
    timestamp: z.string(),
  }),
  z.object({
    type: z.literal("SALE_PAYMENT_ADDED"),
    payment: z.object({
      id: z.string(),
      amount: z.string(),
      mode: z.enum(["cash", "upi", "bank", "advance"]),
      confirmed: z.boolean(),
    }),
    replace: z.boolean().optional(),
    timestamp: z.string(),
  }),
  z.object({
    type: z.literal("SALE_RECONCILED"),
    outcome: z.string(),
    timestamp: z.string(),
  }),
  z.object({
    type: z.literal("SALE_SAVED"),
    saleId: z.string(),
    timestamp: z.string(),
  }),
  z.object({
    type: z.literal("RECEIPT_ANALYZED"),
    receiptId: z.string(),
    detectedFieldsCount: z.number().int().nonnegative(),
    timestamp: z.string(),
  }),
]);

export type TransactionEvent = z.infer<typeof TransactionEventSchema>;
