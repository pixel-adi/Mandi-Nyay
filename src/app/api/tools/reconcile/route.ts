import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { reconcileSale } from "@/finance/engine";
import { WeightUnitSchema } from "@/finance/schemas";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

const SarvamReconcileToolSchema = z.object({
  cropName: z.string().trim().min(1).default("Crop Sale"),
  grossWeight: z.union([z.string(), z.number()]).transform(String),
  weightUnit: WeightUnitSchema.default("quintal"),
  ratePerUnit: z.union([z.string(), z.number()]).transform(String),
  rateUnit: WeightUnitSchema.default("quintal"),
  weightCutKg: z.union([z.string(), z.number()]).optional(),
  monetaryDeductionsRupees: z.union([z.string(), z.number()]).optional(),
  amountReceived: z.union([z.string(), z.number()]).optional(),
});

/**
 * Sarvam Cloud Agent Tool: POST /api/tools/reconcile
 * Computes deterministic hisaab for the Sarvam voice agent to speak aloud.
 */
export async function POST(req: NextRequest) {
  try {
    const json: unknown = await req.json();
    const parsed = SarvamReconcileToolSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid reconcile tool input." },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const d = parsed.data;
    const deductions: Array<{
      id: string;
      label: string;
      kind: "quantity" | "transport";
      amountOrQty: string;
      unit?: "kg";
    }> = [];

    const wtCut = Number(d.weightCutKg ?? 0);
    if (Number.isFinite(wtCut) && wtCut > 0) {
      deductions.push({
        id: "tool_qty_cut",
        label: "Kadta / Weight Cut",
        kind: "quantity",
        amountOrQty: String(wtCut),
        unit: "kg",
      });
    }

    const moneyCut = Number(d.monetaryDeductionsRupees ?? 0);
    if (Number.isFinite(moneyCut) && moneyCut > 0) {
      deductions.push({
        id: "tool_money_cut",
        label: "Transport / Mandi Charges",
        kind: "transport",
        amountOrQty: String(moneyCut),
      });
    }

    const paid = Number(d.amountReceived ?? 0);
    const payments =
      Number.isFinite(paid) && paid >= 0 && d.amountReceived !== undefined
        ? [{ id: "tool_pay_1", amount: String(paid), mode: "cash" as const }]
        : [];

    const breakdown = reconcileSale({
      items: [
        {
          cropName: d.cropName,
          grossWeight: d.grossWeight,
          weightUnit: d.weightUnit,
          ratePerUnit: d.ratePerUnit,
          rateUnit: d.rateUnit,
        },
      ],
      deductions,
      payments,
    });

    const grossAmt = Number(breakdown.grossAmount);
    const qtyCutAmt = Number(breakdown.quantityDeductionAmount);
    const weightCutPct =
      grossAmt > 0 ? Number(((qtyCutAmt / grossAmt) * 100).toFixed(1)) : 0;

    const shouldPromptReceiptPhoto =
      breakdown.outcome === "UNEXPLAINED_SHORTFALL" ||
      breakdown.outcome === "MISSING_INFORMATION" ||
      weightCutPct > 2;

    const spokenSummary = shouldPromptReceiptPhoto
      ? `For ${d.grossWeight} ${d.weightUnit} of ${d.cropName} at ₹${d.ratePerUnit}, gross value is ₹${breakdown.grossAmount} and net payable is ₹${breakdown.expectedPayment}. Received is ₹${breakdown.totalReceived}, so difference is ₹${breakdown.difference}. Please ask the farmer to upload their mandi parchi photo on screen to verify deductions.`
      : `For ${d.grossWeight} ${d.weightUnit} of ${d.cropName} at ₹${d.ratePerUnit}, gross value is ₹${breakdown.grossAmount} and net payable is ₹${breakdown.expectedPayment}. Received ₹${breakdown.totalReceived} matches cleanly.`;

    return NextResponse.json(
      {
        ...breakdown,
        weightCutPct,
        shouldPromptReceiptPhoto,
        spokenSummary,
      },
      { headers: CORS_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to run reconcile tool." },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
