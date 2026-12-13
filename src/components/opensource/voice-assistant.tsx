"use client";

/**
 * Adapted from OpenSourceUI VoiceAssistantWidget
 * Source: https://opensourceui.in/components/voice-assistant
 * License: MIT License (Copyright OpenSourceUI / Bidyut Kundu)
 *
 * Adapted for Mandi Nyay with state-matched Lottie animations inside a
 * subtle neumorphic orb, driven strictly by Sarvam SDK session states.
 */

import React from "react";
import { Mic, MicOff, PhoneOff, Volume2 } from "lucide-react";
import { LottiePlayer } from "@/components/ui/lottie-player";
import { cn } from "@/lib/cn";
import type { VoiceSessionState } from "@/voice/types";

interface VoiceAssistantProps {
  state: VoiceSessionState;
  audioLevel: number;
  statusLabel: string;
  startLabel: string;
  stopLabel: string;
  muteLabel: string;
  unmuteLabel: string;
  onStart: () => void;
  onStop: () => void;
  onToggleMute: () => void;
  disabled?: boolean;
  className?: string;
}

const STATE_LOTTIE: Record<VoiceSessionState, string> = {
  disconnected: "/lotties/mascot-welcome.json",
  connecting: "/lotties/mascot-thinking.json",
  listening: "/lotties/mascot-listening.json",
  speaking: "/lotties/mascot-speaking.json",
  muted: "/lotties/mascot-welcome.json",
  error: "/lotties/mascot-retry.json",
};

export function VoiceAssistant({
  state,
  statusLabel,
  startLabel,
  stopLabel,
  muteLabel,
  unmuteLabel,
  onStart,
  onStop,
  onToggleMute,
  disabled = false,
  className,
}: VoiceAssistantProps) {
  const isActive =
    state === "listening" ||
    state === "speaking" ||
    state === "muted" ||
    state === "connecting";
  const isListening = state === "listening";
  const isSpeaking = state === "speaking";
  const isMuted = state === "muted";
  const isConnecting = state === "connecting";
  const isError = state === "error";

  return (
    <div
      className={cn(
        "mn-neu-card flex flex-col items-center gap-4 rounded-3xl border border-[var(--mn-border)] p-5",
        className
      )}
    >
      {/* Subtle Neumorphic Lottie Voice Orb */}
      <button
        type="button"
        disabled={disabled || isConnecting}
        onClick={isActive ? onStop : onStart}
        aria-label={isActive ? stopLabel : startLabel}
        className={cn(
          "mn-neu-orb relative flex h-28 w-28 items-center justify-center rounded-full border-2 transition-transform active:scale-95 cursor-pointer disabled:opacity-60",
          isListening
            ? "border-[var(--mn-primary)]"
            : isSpeaking
              ? "border-[var(--mn-warm-accent)]"
              : isError
                ? "border-[var(--mn-danger)]/50"
                : "border-[var(--mn-border)]"
        )}
      >
        <LottiePlayer
          key={STATE_LOTTIE[state]}
          src={STATE_LOTTIE[state]}
          className="h-22 w-22"
        />
      </button>

      {/* Status Dot + Explicit Text Label */}
      <div className="flex items-center gap-2 text-center">
        <span
          className={cn(
            "h-2.5 w-2.5 shrink-0 rounded-full",
            isListening
              ? "bg-[var(--mn-primary)]"
              : isSpeaking
                ? "bg-[var(--mn-warm-accent)]"
                : isError
                  ? "bg-[var(--mn-danger)]"
                  : "bg-[var(--mn-muted-text)]/50"
          )}
        />
        {isSpeaking && (
          <Volume2 className="h-4 w-4 shrink-0 text-[var(--mn-warm-accent)]" />
        )}
        <p className="text-sm font-semibold text-[var(--mn-dark-text)]">
          {statusLabel}
        </p>
      </div>

      {/* Controls */}
      <div className="flex w-full items-center justify-center gap-3">
        {!isActive ? (
          <button
            type="button"
            disabled={disabled || isConnecting}
            onClick={onStart}
            className="min-h-12 flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--mn-primary)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--mn-primary-hover)] transition-colors cursor-pointer disabled:opacity-50"
          >
            <Mic className="h-4 w-4" />
            <span>{startLabel}</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onToggleMute}
              disabled={isConnecting}
              className={cn(
                "min-h-11 flex-1 inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer",
                isMuted
                  ? "border-[var(--mn-warm-accent)] bg-[var(--mn-warm-accent-soft)] text-[var(--mn-dark-text)]"
                  : "border-[var(--mn-border)] bg-[var(--mn-soft-green)] text-[var(--mn-dark-text)]"
              )}
            >
              {isMuted ? (
                <>
                  <Mic className="h-4 w-4" />
                  {unmuteLabel}
                </>
              ) : (
                <>
                  <MicOff className="h-4 w-4" />
                  {muteLabel}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onStop}
              className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--mn-danger-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--mn-danger)] hover:bg-[#f7dbd6] transition-colors cursor-pointer"
            >
              <PhoneOff className="h-4 w-4" />
              {stopLabel}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
