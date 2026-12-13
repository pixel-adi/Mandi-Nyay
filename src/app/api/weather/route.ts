import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get("lat") ?? "22.7196");
  const lng = Number(searchParams.get("lng") ?? "75.8577");

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json({ error: "Invalid coordinates." }, { status: 400 });
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m&daily=precipitation_probability_max&forecast_days=2&timezone=Asia/Kolkata`;
    const res = await fetch(url, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) {
      return NextResponse.json({ available: false }, { status: 200 });
    }
    const json = (await res.json()) as {
      current?: { temperature_2m?: number };
      daily?: { precipitation_probability_max?: number[] };
    };
    const tempC = json.current?.temperature_2m ?? null;
    const probs = Array.isArray(json.daily?.precipitation_probability_max)
      ? json.daily.precipitation_probability_max.filter((n) => Number.isFinite(n))
      : [];
    const rainChancePct = probs.length > 0 ? Math.max(...probs) : 0;
    const moistureRisk = rainChancePct >= 45 ? "high" : "normal";

    return NextResponse.json({
      available: true,
      tempC,
      rainChancePct,
      moistureRisk,
      advisory:
        moistureRisk === "high"
          ? `Rain risk (${rainChancePct}%) — cover grain & guard against >2% moisture karda cuts.`
          : `Dry weather (${rainChancePct}% rain risk) — standard ≤2% karda norm applies.`,
    });
  } catch {
    return NextResponse.json({ available: false }, { status: 200 });
  }
}
