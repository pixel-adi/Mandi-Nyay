import { NextRequest, NextResponse } from "next/server";
import { getSarvamApiKey } from "@/lib/sarvam-key";

const SARVAM_APP_RUNTIME_BASE = "https://apps.sarvam.ai/api/app-runtime";

async function proxyToSarvam(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const apiKey = getSarvamApiKey();
  if (!apiKey) {
    return NextResponse.json(
      { error: "SARVAM_API_KEY is not configured." },
      { status: 503 }
    );
  }

  const { path } = await context.params;
  const subPath = path.map((seg) => encodeURIComponent(seg)).join("/");
  const incomingUrl = new URL(req.url);
  const targetUrl = new URL(`${SARVAM_APP_RUNTIME_BASE}/${subPath}`);
  incomingUrl.searchParams.forEach((value, key) => {
    targetUrl.searchParams.set(key, value);
  });

  try {
    const init: RequestInit = {
      method: req.method,
      headers: {
        "X-API-Key": apiKey,
        "api-subscription-key": apiKey,
        Accept: "application/json",
        ...(req.method !== "GET" ? { "Content-Type": "application/json" } : {}),
      },
      signal: AbortSignal.timeout(6000),
    };

    if (req.method !== "GET" && req.method !== "HEAD") {
      const body = await req.text();
      if (body) init.body = body;
    }

    const upstream = await fetch(targetUrl.toString(), init);
    const text = await upstream.text();
    const contentType = upstream.headers.get("content-type") ?? "application/json";

    return new NextResponse(text, {
      status: upstream.status,
      headers: { "Content-Type": contentType },
    });
  } catch {
    return NextResponse.json(
      { error: "Timed out reaching Sarvam runtime." },
      { status: 504 }
    );
  }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyToSarvam(req, context);
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyToSarvam(req, context);
}
