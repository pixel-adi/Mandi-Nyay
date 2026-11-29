import type { SupabaseClient } from "@supabase/supabase-js";
import type { ReconciliationBreakdown } from "@/finance/types";
import type { SavedSaleRecord } from "./local-history";

export interface SaveSaleParams {
  supabase: SupabaseClient;
  userId: string;
  idempotencyKey: string;
  cropName: string;
  breakdown: ReconciliationBreakdown;
}

export async function saveSaleIdempotent({
  supabase,
  userId,
  idempotencyKey,
  cropName,
  breakdown,
}: SaveSaleParams): Promise<{ id: string } | null> {
  const { data, error } = await supabase
    .from("sales")
    .upsert(
      {
        user_id: userId,
        idempotency_key: idempotencyKey,
        crop_summary: cropName,
        outcome: breakdown.outcome,
        gross_amount: breakdown.grossAmount,
        quantity_deduction_amount: breakdown.quantityDeductionAmount,
        monetary_deduction_amount: breakdown.monetaryDeductionAmount,
        expected_payment: breakdown.expectedPayment,
        total_received: breakdown.totalReceived,
        difference: breakdown.difference,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,idempotency_key" }
    )
    .select("id")
    .single();

  if (error || !data) {
    return null;
  }

  return { id: String(data.id) };
}

export async function listUserSales(
  supabase: SupabaseClient,
  userId: string
): Promise<SavedSaleRecord[]> {
  const { data, error } = await supabase
    .from("sales")
    .select(
      "id, crop_summary, outcome, gross_amount, quantity_deduction_amount, monetary_deduction_amount, expected_payment, total_received, difference, created_at"
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !data) return [];

  return data.map((row) => ({
    id: String(row.id),
    cropName: String(row.crop_summary),
    createdAt: String(row.created_at),
    source: "supabase",
    breakdown: {
      outcome: row.outcome,
      grossAmount: String(row.gross_amount),
      quantityDeductionAmount: String(row.quantity_deduction_amount),
      monetaryDeductionAmount: String(row.monetary_deduction_amount),
      expectedPayment: String(row.expected_payment),
      totalReceived: String(row.total_received),
      pendingPromisedAmount: "0.00",
      difference: String(row.difference),
      effectiveWeightKg: "0.00",
      warnings: [],
      missingFields: [],
    },
  }));
}
