"use client";

import React from "react";
import { Mic, MicOff } from "lucide-react";
import { useVoiceAgent } from "@/voice/voice-provider";
import { useLocale } from "@/lib/i18n/locale-provider";
import { cn } from "@/lib/cn";

/**
 * Always-visible microphone status indicator when a voice session is active.
 * Ensures the app never records silently without clear visual feedback.
 */
export function MicIndicator() {
  const { state } = useVoiceAgent();
  const { t } = useLocale();

  const isVisible =
    state === "listening" || state === "speaking" || state === "muted" || state === "connecting";

  if (!isVisible) return null;

  const isMuted = state === "muted";

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold border",
        isMuted
          ? "bg-[var(--mn-warm-accent-soft)] border-[var(--mn-warm-accent)] text-[var(--mn-dark-text)]"
          : "bg-[var(--mn-soft-green)] border-[var(--mn-primary)]/30 text-[var(--mn-primary)]"
      )}
    >
      {isMuted ? (
        <MicOff className="h-3.5 w-3.5" />
      ) : (
        <span className="relative flex h-2.5 w-2.5 items-center justify-center">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--mn-primary)] opacity-60" />
          <Mic className="relative h-3 w-3" />
        </span>
      )}
      <span>{isMuted ? t.voice.micMutedPill : t.voice.micActivePill}</span>
    </div>
  );
}
