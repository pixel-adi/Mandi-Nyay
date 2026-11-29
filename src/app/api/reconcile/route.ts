import { NextRequest, NextResponse } from "next/server";
import { ReconciliationInputSchema } from "@/finance/schemas";
import { reconcileSale } from "@/finance/engine";

/**
 * Authoritative server-side financial reconciliation endpoint.
 * All payment calculations are executed here using decimal.js.
 */
export async function POST(request: NextRequest) {
  try {
    const json: unknown = await request.json();
    const parsed = ReconciliationInputSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid transaction details.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const breakdown = reconcileSale(parsed.data);
    return NextResponse.json({ breakdown }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to reconcile transaction." },
      { status: 500 }
    );
  }
}
