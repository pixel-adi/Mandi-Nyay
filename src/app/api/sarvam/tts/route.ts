import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isSupportedLocale, type Locale } from "@/lib/i18n/dictionaries";
import { SPEECH_LANG_MAP } from "@/lib/i18n/speech-locale";

const TtsRequestSchema = z.object({
  text: z.string().trim().min(1).max(600),
  locale: z.string().optional(),
});

async function requestSarvamTts(
  apiKey: string,
  text: string,
  targetLanguageCode: string,
  model: string,
  speaker: string
): Promise<string | null> {
  const upstream = await fetch("https://api.sarvam.ai/text-to-speech", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-subscription-key": apiKey,
    },
    body: JSON.stringify({
      text,
      inputs: [text],
      target_language_code: targetLanguageCode,
      speaker,
      model,
      pace: 0.96,
      enable_preprocessing: true,
    }),
    signal: AbortSignal.timeout(4500),
  });

  if (!upstream.ok) return null;
  const data = (await upstream.json()) as { audios?: string[] };
  return data.audios?.[0] ?? null;
}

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

    // Try natural bulbul:v3 voice first, then classic v2 fallback
    const audioBase64 =
      (await requestSarvamTts(apiKey, parsed.data.text, targetLanguageCode, "bulbul:v3", "ritu")) ??
      (await requestSarvamTts(apiKey, parsed.data.text, targetLanguageCode, "bulbul:v3", "shubh")) ??
      (await requestSarvamTts(apiKey, parsed.data.text, targetLanguageCode, "bulbul:v2", "anushka"));

    if (!audioBase64) {
      return NextResponse.json({ fallback: true }, { status: 200 });
    }

    return NextResponse.json({ audioBase64, fallback: false }, { status: 200 });
  } catch {
    return NextResponse.json({ fallback: true }, { status: 200 });
  }
}
