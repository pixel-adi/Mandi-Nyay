import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isSupportedLocale, type Locale } from "@/lib/i18n/dictionaries";
import { SPEECH_LANG_MAP } from "@/lib/i18n/speech-locale";
import { getSarvamSubscriptionKey } from "@/lib/sarvam-key";

const TtsRequestSchema = z.object({
  text: z.string().trim().min(1).max(600),
  locale: z.string().optional(),
});

async function callSarvamTts(
  apiKey: string,
  body: Record<string, unknown>
): Promise<{ audioBase64: string | null; error?: string }> {
  try {
    const upstream = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(4500),
    });

    if (!upstream.ok) {
      const errText = await upstream.text().catch(() => "");
      return { audioBase64: null, error: `${upstream.status}: ${errText.slice(0, 120)}` };
    }
    const data = (await upstream.json()) as { audios?: string[] };
    return { audioBase64: data.audios?.[0] ?? null };
  } catch (err) {
    return { audioBase64: null, error: err instanceof Error ? err.message : "timeout" };
  }
}

export async function POST(req: NextRequest) {
  const apiKey = getSarvamSubscriptionKey();
  if (!apiKey) {
    return NextResponse.json({ fallback: true, reason: "no_key" }, { status: 200 });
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

    const v3 = await callSarvamTts(apiKey, {
      text: parsed.data.text,
      target_language_code: targetLanguageCode,
      speaker: "ritu",
      model: "bulbul:v3",
      pace: 0.96,
    });
    if (v3.audioBase64) {
      return NextResponse.json({ audioBase64: v3.audioBase64, fallback: false }, { status: 200 });
    }

    const v2 = await callSarvamTts(apiKey, {
      inputs: [parsed.data.text],
      target_language_code: targetLanguageCode,
      speaker: "meera",
      model: "bulbul:v2",
      pace: 0.96,
      enable_preprocessing: true,
    });
    if (v2.audioBase64) {
      return NextResponse.json({ audioBase64: v2.audioBase64, fallback: false }, { status: 200 });
    }

    return NextResponse.json(
      { fallback: true, reason: v3.error ?? v2.error ?? "empty_audio" },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ fallback: true }, { status: 200 });
  }
}
