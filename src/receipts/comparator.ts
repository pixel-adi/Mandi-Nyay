import type { SaleDraft } from "@/transactions/events";
import type { ExtractedReceiptFields } from "./extractor";

export type FieldComparisonStatus =
  | "MATCH"
  | "CONFLICT"
  | "NEW_DETECTED"
  | "LOW_CONFIDENCE";

export interface ReceiptFieldComparison {
  field: string;
  label: string;
  farmerValue?: string;
  farmerConfirmed: boolean;
  receiptValue?: string;
  status: FieldComparisonStatus;
}

/**
 * Compares OCR-extracted receipt values against the farmer's draft.
 * Never mutates or overwrites farmer-confirmed figures.
 */
export function compareReceiptWithDraft(
  draft: SaleDraft,
  extracted: ExtractedReceiptFields,
  confidence: number
): ReceiptFieldComparison[] {
  const lowConf = confidence < 0.6;

  const pairs: Array<{
    field: string;
    label: string;
    farmerValue?: string;
    farmerConfirmed: boolean;
    receiptValue?: string;
  }> = [
    {
      field: "cropName",
      label: "Crop",
      farmerValue: draft.cropName?.value,
      farmerConfirmed: Boolean(draft.cropName?.confirmed),
      receiptValue: extracted.cropName,
    },
    {
      field: "grossWeight",
      label: "Gross Weight",
      farmerValue: draft.grossWeight?.value,
      farmerConfirmed: Boolean(draft.grossWeight?.confirmed),
      receiptValue: extracted.grossWeight,
    },
    {
      field: "ratePerUnit",
      label: "Rate (₹)",
      farmerValue: draft.ratePerUnit?.value,
      farmerConfirmed: Boolean(draft.ratePerUnit?.confirmed),
      receiptValue: extracted.ratePerUnit,
    },
    {
      field: "totalPaid",
      label: "Payment Received (₹)",
      farmerValue: draft.payments[0]?.amount,
      farmerConfirmed: Boolean(draft.payments[0]?.confirmed),
      receiptValue: extracted.totalPaid,
    },
  ];

  return pairs
    .filter((p) => p.farmerValue || p.receiptValue)
    .map((p) => {
      let status: FieldComparisonStatus;
      if (lowConf && p.receiptValue) {
        status = "LOW_CONFIDENCE";
      } else if (!p.farmerValue && p.receiptValue) {
        status = "NEW_DETECTED";
      } else if (
        p.farmerValue &&
        p.receiptValue &&
        p.farmerValue.trim().toLowerCase() !== p.receiptValue.trim().toLowerCase()
      ) {
        status = "CONFLICT";
      } else {
        status = "MATCH";
      }

      return {
        field: p.field,
        label: p.label,
        farmerValue: p.farmerValue,
        farmerConfirmed: p.farmerConfirmed,
        receiptValue: p.receiptValue,
        status,
      };
    });
}
