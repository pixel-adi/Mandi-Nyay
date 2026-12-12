import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { convertMandiUnit, reconcileSale } from "@/finance/engine";
import { formatINRCompact } from "@/lib/finance/format-inr";
import type { WeightUnit } from "@/finance/types";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

function normalizeUnit(raw: unknown): WeightUnit | "mann" | "bori" | "moota" {
  const s = String(raw ?? "quintal").trim().toLowerCase();
  if (/tonne|ton|टन/.test(s)) return "tonne";
  if (/mann|man|maund|मन/.test(s)) return "mann";
  if (/bori|bag|बोरी/.test(s)) return "bori";
  if (/moota|mota|मूटा/.test(s)) return "moota";
  if (/kg|kilo|किलो/.test(s)) return "kg";
  return "quintal";
}

function cleanNumericString(raw: unknown): string | undefined {
  if (raw === null || raw === undefined) return undefined;
  const cleaned = String(raw).replace(/,/g, "").replace(/[₹\s]/g, "").trim();
  if (!cleaned) return undefined;
  const match = cleaned.match(/-?\d+(?:\.\d+)?/);
  return match ? match[0] : undefined;
}

const FlexibleNumber = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform(cleanNumericString);

const SarvamReconcileToolSchema = z.object({
  cropName: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v) => (v && v.trim() ? v.trim() : "Crop Sale")),
  grossWeight: FlexibleNumber.refine((v) => v !== undefined && Number(v) > 0, {
    message: "grossWeight must be a positive number",
  }),
  weightUnit: z.unknown().transform(normalizeUnit),
  ratePerUnit: FlexibleNumber.refine((v) => v !== undefined && Number(v) > 0, {
    message: "ratePerUnit must be a positive number",
  }),
  rateUnit: z.unknown().transform(normalizeUnit),
  weightCutKg: FlexibleNumber.optional(),
  monetaryDeductionsRupees: FlexibleNumber.optional(),
  amountReceived: FlexibleNumber.optional(),
});

/**
 * Sarvam Cloud Agent Tool: POST /api/tools/reconcile
 * Computes deterministic hisaab for the Sarvam voice agent to speak aloud.
 */
export async function POST(req: NextRequest) {
  try {
    const rawJson = (await req.json()) as Record<string, unknown>;
    const normalizedInput = {
      cropName: rawJson.cropName ?? rawJson.crop_name ?? rawJson.crop,
      grossWeight: rawJson.grossWeight ?? rawJson.gross_weight,
      weightUnit: rawJson.weightUnit ?? rawJson.weight_unit,
      ratePerUnit: rawJson.ratePerUnit ?? rawJson.rate_per_unit ?? rawJson.rate,
      rateUnit: rawJson.rateUnit ?? rawJson.rate_unit ?? rawJson.weightUnit ?? rawJson.weight_unit,
      weightCutKg: rawJson.weightCutKg ?? rawJson.weight_cut_kg,
      monetaryDeductionsRupees:
        rawJson.monetaryDeductionsRupees ??
        rawJson.monetary_deductions_rupees ??
        rawJson.deductions,
      amountReceived: rawJson.amountReceived ?? rawJson.amount_received,
    };

    const parsed = SarvamReconcileToolSchema.safeParse(normalizedInput);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid reconcile tool input.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const d = parsed.data;
    let baseWeight = d.grossWeight!;
    let baseWeightUnit: WeightUnit;
    if (d.weightUnit === "mann" || d.weightUnit === "bori" || d.weightUnit === "moota") {
      baseWeight = convertMandiUnit(baseWeight, d.weightUnit, "kg");
      baseWeightUnit = "kg";
    } else {
      baseWeightUnit = d.weightUnit;
    }

    const baseRateUnit: WeightUnit =
      d.rateUnit === "kg" || d.rateUnit === "tonne" ? d.rateUnit : "quintal";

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
          grossWeight: baseWeight,
          weightUnit: baseWeightUnit,
          ratePerUnit: d.ratePerUnit!,
          rateUnit: baseRateUnit,
        },
      ],
      deductions,
      payments,
    });

    const weightCutPct = breakdown.weightCutPct ?? 0;

    const shouldPromptReceiptPhoto =
      breakdown.outcome === "UNEXPLAINED_SHORTFALL" ||
      breakdown.outcome === "MISSING_INFORMATION" ||
      weightCutPct > 2 ||
      (breakdown.apmcAlerts?.length ?? 0) > 0;

    const expStr = formatINRCompact(breakdown.expectedPayment);
    const paidStr = formatINRCompact(breakdown.totalReceived);
    const diffStr = formatINRCompact(breakdown.difference);

    const alertNote =
      breakdown.apmcAlerts && breakdown.apmcAlerts.length > 0
        ? ` Alert: ${breakdown.apmcAlerts[0].message}`
        : "";

    const spokenSummary = shouldPromptReceiptPhoto
      ? `Payable is ${expStr} and you received ${paidStr}, leaving ${diffStr} due.${alertNote} Ask the farmer to tap the Parchi camera button below to verify deductions.`
      : `Payable is ${expStr} and ${paidStr} received matches cleanly.`;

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
