import { NextRequest, NextResponse } from "next/server";
import { getSarvamSubscriptionKey } from "@/lib/sarvam-key";

export async function POST(req: NextRequest) {
  const apiKey = getSarvamSubscriptionKey();
  if (!apiKey) {
    return NextResponse.json(
      { error: "SARVAM_API_KEY is not configured." },
      { status: 503 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Audio file is required." }, { status: 400 });
    }

    const upstreamForm = new FormData();
    upstreamForm.append("file", file);
    upstreamForm.append("model", "saaras:v2.5");

    const languageCode = formData.get("language_code");
    if (typeof languageCode === "string" && languageCode.trim()) {
      upstreamForm.append("language_code", languageCode.trim());
    }

    const upstream = await fetch("https://api.sarvam.ai/speech-to-text", {
      method: "POST",
      headers: {
        "api-subscription-key": apiKey,
      },
      body: upstreamForm,
      signal: AbortSignal.timeout(6000),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Sarvam STT request failed." },
        { status: upstream.status }
      );
    }

    const data = (await upstream.json()) as {
      transcript?: string;
      language_code?: string;
    };
    return NextResponse.json({
      transcript: data.transcript ?? "",
      languageCode: data.language_code ?? null,
    });
  } catch {
    return NextResponse.json(
      { error: "Timed out transcribing audio." },
      { status: 504 }
    );
  }
}
