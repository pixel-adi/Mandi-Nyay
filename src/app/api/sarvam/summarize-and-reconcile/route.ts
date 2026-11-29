import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { reconcileSale } from "@/finance/engine";
import { WeightUnitSchema } from "@/finance/schemas";

const SummarizeRequestSchema = z.object({
  cropName: z.string().trim().min(1).default("Crop Sale"),
  grossWeight: z.string().trim().optional(),
  weightUnit: WeightUnitSchema.default("quintal"),
  ratePerUnit: z.string().trim().optional(),
  rateUnit: WeightUnitSchema.default("quintal"),
  deductions: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        kind: z.enum([
          "quantity",
          "transport",
          "mandi_fee",
          "commission",
          "labour",
          "other",
        ]),
        amountOrQty: z.string(),
        unit: WeightUnitSchema.optional(),
      })
    )
    .default([]),
  payments: z
    .array(
      z.object({
        id: z.string(),
        amount: z.string(),
        mode: z.enum(["cash", "upi", "bank", "advance"]),
      })
    )
    .default([]),
});

/**
 * Conversation-to-Receipt calculation tool:
 * Sums captured draft & conversation items and executes deterministic decimal.js reconciliation.
 */
export async function POST(request: NextRequest) {
  try {
    const json: unknown = await request.json();
    const parsed = SummarizeRequestSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid conversation summary input." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const hasWeight = d.grossWeight && Number(d.grossWeight) > 0;
    const hasRate = d.ratePerUnit && Number(d.ratePerUnit) > 0;

    const breakdown = reconcileSale({
      items:
        hasWeight && hasRate
          ? [
              {
                cropName: d.cropName,
                grossWeight: d.grossWeight,
                weightUnit: d.weightUnit,
                ratePerUnit: d.ratePerUnit!,
                rateUnit: d.rateUnit,
              },
            ]
          : [],
      deductions: d.deductions.filter((x) => Number(x.amountOrQty) > 0),
      payments: d.payments.filter((p) => Number(p.amount) >= 0),
    });

    return NextResponse.json({
      cropName: d.cropName,
      weightLabel: hasWeight ? `${d.grossWeight} ${d.weightUnit}` : undefined,
      rateLabel: hasRate ? `₹${d.ratePerUnit}/${d.rateUnit}` : undefined,
      breakdown,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to calculate conversation receipt." },
      { status: 500 }
    );
  }
}
