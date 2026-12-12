import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { convertMandiUnit } from "@/finance/engine";

const UnitSchema = z.enum(["kg", "quintal", "tonne", "mann", "bori", "moota"]);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

/**
 * Sarvam Cloud Agent Tool: GET /api/tools/unit-convert?value=40&from=mann&to=quintal
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const valueStr = searchParams.get("value")?.trim() ?? "";
  const fromParsed = UnitSchema.safeParse(searchParams.get("from")?.toLowerCase() ?? "mann");
  const toParsed = UnitSchema.safeParse(searchParams.get("to")?.toLowerCase() ?? "quintal");

  const numVal = Number(valueStr);
  if (!Number.isFinite(numVal) || numVal < 0 || !fromParsed.success || !toParsed.success) {
    return NextResponse.json(
      { error: "Invalid unit conversion parameters." },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const converted = convertMandiUnit(numVal, fromParsed.data, toParsed.data);
  const kg = convertMandiUnit(numVal, fromParsed.data, "kg");
  const spokenSummary = `${numVal} ${fromParsed.data} equals ${converted} ${toParsed.data} (${kg} kg).`;

  return NextResponse.json(
    {
      value: numVal,
      from: fromParsed.data,
      to: toParsed.data,
      convertedValue: converted,
      kgEquivalent: kg,
      spokenSummary,
    },
    { headers: CORS_HEADERS }
  );
}
