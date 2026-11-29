import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/auth/supabase-server";
import { listUserSales, saveSaleIdempotent } from "@/db/sales-repo";

const SaveSaleBodySchema = z.object({
  idempotencyKey: z.string().min(4),
  cropName: z.string().min(1),
  breakdown: z.object({
    outcome: z.enum([
      "MATCHED",
      "UNEXPLAINED_SHORTFALL",
      "PARTIALLY_PAID",
      "HIGHER_PAYMENT",
      "MISSING_INFORMATION",
      "SOURCE_CONFLICT",
    ]),
    grossAmount: z.string(),
    quantityDeductionAmount: z.string(),
    monetaryDeductionAmount: z.string(),
    expectedPayment: z.string(),
    totalReceived: z.string(),
    pendingPromisedAmount: z.string(),
    difference: z.string(),
    effectiveWeightKg: z.string(),
    warnings: z.array(z.string()),
    missingFields: z.array(z.string()),
  }),
});

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false, sales: [] }, { status: 200 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { configured: true, authenticated: false, sales: [] },
      { status: 200 }
    );
  }

  const sales = await listUserSales(supabase, user.id);
  return NextResponse.json(
    { configured: true, authenticated: true, sales },
    { status: 200 }
  );
}

export async function POST(request: NextRequest) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { configured: false, saved: false, mode: "local-trial" },
      { status: 200 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Sign in to save to cloud history." },
      { status: 401 }
    );
  }

  const json: unknown = await request.json();
  const parsed = SaveSaleBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid sale payload." }, { status: 400 });
  }

  const saved = await saveSaleIdempotent({
    supabase,
    userId: user.id,
    idempotencyKey: parsed.data.idempotencyKey,
    cropName: parsed.data.cropName,
    breakdown: parsed.data.breakdown,
  });

  if (!saved) {
    return NextResponse.json(
      { error: "Failed to save sale to Supabase." },
      { status: 500 }
    );
  }

  return NextResponse.json({ configured: true, saved: true, id: saved.id });
}
