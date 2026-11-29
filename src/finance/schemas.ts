import { z } from "zod";

const PositiveNumericString = z
  .string()
  .trim()
  .refine((v) => v !== "" && !Number.isNaN(Number(v)) && Number(v) >= 0, {
    message: "Must be a valid non-negative number",
  });

const SignedNumericString = z
  .string()
  .trim()
  .refine((v) => v !== "" && !Number.isNaN(Number(v)), {
    message: "Must be a valid number",
  });

export const WeightUnitSchema = z.enum(["kg", "quintal", "tonne"]);

export const CropLineItemSchema = z.object({
  cropName: z.string().trim().min(1),
  grade: z.string().trim().optional(),
  grossWeight: PositiveNumericString.optional(),
  netWeight: PositiveNumericString.optional(),
  weightUnit: WeightUnitSchema,
  ratePerUnit: PositiveNumericString,
  rateUnit: WeightUnitSchema,
  rateAdjustmentPerUnit: SignedNumericString.optional(),
});

export const DeductionInputSchema = z.object({
  id: z.string().min(1),
  label: z.string().trim().min(1),
  kind: z.enum([
    "quantity",
    "transport",
    "mandi_fee",
    "commission",
    "labour",
    "other",
  ]),
  amountOrQty: PositiveNumericString,
  unit: WeightUnitSchema.optional(),
  alreadyReflectedInNetWeight: z.boolean().optional(),
});

export const PaymentInputSchema = z.object({
  id: z.string().min(1),
  amount: PositiveNumericString,
  mode: z.enum(["cash", "upi", "bank", "advance"]),
  isPendingPromise: z.boolean().optional(),
});

export const ReconciliationInputSchema = z.object({
  items: z.array(CropLineItemSchema),
  deductions: z.array(DeductionInputSchema),
  payments: z.array(PaymentInputSchema),
  hasSourceConflict: z.boolean().optional(),
  conflictDetails: z.array(z.string()).optional(),
});
