import type { Locale } from "./dictionaries";
import { SPEECH_LANG_MAP } from "./speech-locale";

let activeAudio: HTMLAudioElement | null = null;

export function pickNaturalVoice(langCode: string): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const langPrefix = langCode.split("-")[0].toLowerCase();
  const matching = voices.filter(
    (v) =>
      v.lang.toLowerCase() === langCode.toLowerCase() ||
      v.lang.toLowerCase().startsWith(`${langPrefix}-`)
  );
  if (matching.length === 0) return null;

  const preferred = matching.find((v) =>
    /google|natural|neural|siri|lekha|rishi|veena|heera|kalpana/i.test(v.name)
  );
  return preferred ?? matching[0];
}

export function stopTtsPlayback(): void {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakWithSarvamFallback(params: {
  text: string;
  locale: Locale;
  onStart?: () => void;
  onEnd?: () => void;
}): Promise<void> {
  if (typeof window === "undefined") return;
  stopTtsPlayback();
  params.onStart?.();

  try {
    const res = await fetch("/api/sarvam/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: params.text.slice(0, 450), locale: params.locale }),
    });
    const data = (await res.json()) as { audioBase64?: string; fallback?: boolean };
    if (data.audioBase64 && !data.fallback) {
      const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
      activeAudio = audio;
      audio.onended = () => {
        activeAudio = null;
        params.onEnd?.();
      };
      audio.onerror = () => {
        activeAudio = null;
        params.onEnd?.();
      };
      await audio.play();
      return;
    }
  } catch {
    // Fall through to browser speechSynthesis
  }

  if ("speechSynthesis" in window) {
    const langCode = SPEECH_LANG_MAP[params.locale] ?? "hi-IN";
    const utt = new SpeechSynthesisUtterance(params.text);
    utt.lang = langCode;
    const voice = pickNaturalVoice(langCode);
    if (voice) utt.voice = voice;
    utt.rate = 0.96;
    utt.onend = () => params.onEnd?.();
    utt.onerror = () => params.onEnd?.();
    window.speechSynthesis.speak(utt);
  } else {
    params.onEnd?.();
  }
}
