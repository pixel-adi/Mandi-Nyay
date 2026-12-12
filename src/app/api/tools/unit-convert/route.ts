import { NextRequest, NextResponse } from "next/server";
import { convertMandiUnit } from "@/finance/engine";
import type { ExtendedMandiUnit } from "@/finance/types";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

function normalizeUnit(raw: unknown, fallback: ExtendedMandiUnit): ExtendedMandiUnit {
  const s = String(raw ?? "").trim().toLowerCase();
  if (!s) return fallback;
  if (/tonne|ton|टन/.test(s)) return "tonne";
  if (/quintal|qtl|\bq\b|क्विंटल/.test(s)) return "quintal";
  if (/mann|man|maund|मन/.test(s)) return "mann";
  if (/bori|bag|बोरी/.test(s)) return "bori";
  if (/moota|mota|मूटा/.test(s)) return "moota";
  if (/kg|kilo|किलो/.test(s)) return "kg";
  return fallback;
}

function handleConvert(rawParams: Record<string, unknown>) {
  const rawVal = String(rawParams.value ?? rawParams.amount ?? rawParams.qty ?? "")
    .replace(/,/g, "")
    .trim();
  const fromUnit = normalizeUnit(rawParams.from ?? rawParams.fromUnit, "mann");
  const toUnit = normalizeUnit(rawParams.to ?? rawParams.toUnit, "quintal");

  if (!rawVal) {
    return NextResponse.json(
      {
        outcome: "MISSING_INFORMATION",
        missingFields: ["value"],
        from: fromUnit,
        to: toUnit,
        spokenSummary:
          "Please share the quantity you want to convert, for example 40 mann to quintal.",
      },
      { status: 200, headers: CORS_HEADERS }
    );
  }

  const numVal = Number(rawVal);
  if (!Number.isFinite(numVal) || numVal < 0) {
    return NextResponse.json(
      { error: "Invalid numeric value for unit conversion." },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const converted = convertMandiUnit(numVal, fromUnit, toUnit);
  const kg = convertMandiUnit(numVal, fromUnit, "kg");
  const spokenSummary = `${numVal} ${fromUnit} equals ${converted} ${toUnit} (${kg} kg).`;

  return NextResponse.json(
    {
      value: numVal,
      from: fromUnit,
      to: toUnit,
      convertedValue: converted,
      kgEquivalent: kg,
      spokenSummary,
    },
    { status: 200, headers: CORS_HEADERS }
  );
}

/**
 * Sarvam Cloud Agent Tool: GET/POST /api/tools/unit-convert?value=40&from=mann&to=quintal
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  return handleConvert({
    value: searchParams.get("value") ?? "",
    from: searchParams.get("from") ?? "",
    to: searchParams.get("to") ?? "",
  });
}

export async function POST(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const nested =
    (body.arguments as Record<string, unknown> | undefined) ??
    (body.parameters as Record<string, unknown> | undefined) ??
    body;
  return handleConvert({
    value: nested.value ?? nested.amount ?? nested.qty ?? searchParams.get("value") ?? "",
    from: nested.from ?? nested.fromUnit ?? searchParams.get("from") ?? "",
    to: nested.to ?? nested.toUnit ?? searchParams.get("to") ?? "",
  });
}
