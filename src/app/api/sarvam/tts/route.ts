import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isSupportedLocale, type Locale } from "@/lib/i18n/dictionaries";
import { SPEECH_LANG_MAP } from "@/lib/i18n/speech-locale";

const TtsRequestSchema = z.object({
  text: z.string().trim().min(1).max(500),
  locale: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const apiKey = process.env.SARVAM_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({ fallback: true }, { status: 200 });
  }

  try {
    const json: unknown = await req.json();
    const parsed = TtsRequestSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid TTS input." }, { status: 400 });
    }

    const locale: Locale =
      parsed.data.locale && isSupportedLocale(parsed.data.locale)
        ? parsed.data.locale
        : "hi";
    const targetLanguageCode = SPEECH_LANG_MAP[locale] ?? "hi-IN";

    const upstream = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body: JSON.stringify({
        inputs: [parsed.data.text],
        target_language_code: targetLanguageCode,
        speaker: "anushka",
        model: "bulbul:v2",
        pace: 0.95,
        enable_preprocessing: true,
      }),
      signal: AbortSignal.timeout(4000),
    });

    if (!upstream.ok) {
      return NextResponse.json({ fallback: true }, { status: 200 });
    }

    const data = (await upstream.json()) as { audios?: string[] };
    const audioBase64 = data.audios?.[0];
    if (!audioBase64) {
      return NextResponse.json({ fallback: true }, { status: 200 });
    }

    return NextResponse.json({ audioBase64, fallback: false }, { status: 200 });
  } catch {
    return NextResponse.json({ fallback: true }, { status: 200 });
  }
}
