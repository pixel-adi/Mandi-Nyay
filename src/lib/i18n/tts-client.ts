import type { Locale } from "./dictionaries";
import { SPEECH_LANG_MAP } from "./speech-locale";

let activeAudio: HTMLAudioElement | null = null;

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
    const utt = new SpeechSynthesisUtterance(params.text);
    utt.lang = SPEECH_LANG_MAP[params.locale] ?? "hi-IN";
    utt.rate = 0.95;
    utt.onend = () => params.onEnd?.();
    utt.onerror = () => params.onEnd?.();
    window.speechSynthesis.speak(utt);
  } else {
    params.onEnd?.();
  }
}
