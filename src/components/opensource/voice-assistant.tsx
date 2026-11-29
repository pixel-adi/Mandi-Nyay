"use client";

/**
 * Adapted from OpenSourceUI VoiceAssistantWidget
 * Source: https://opensourceui.in/components/voice-assistant
 * License: MIT License (Copyright OpenSourceUI / Bidyut Kundu)
 *
 * Adapted for Mandi Nyay to be strictly driven by real Sarvam SDK session
 * states, audio levels, and explicit user-gesture microphone controls.
 */

import React from "react";
import { Mic, MicOff, PhoneOff, Loader2, AlertCircle, Volume2 } from "lucide-react";
import { cn } from "@/lib/cn";
import type { VoiceSessionState } from "@/voice/types";

interface VoiceAssistantProps {
  state: VoiceSessionState;
  audioLevel: number; // 0..1 normalized real audio level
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

const BAR_WEIGHTS = [0.45, 0.72, 1, 0.85, 0.6, 0.9, 0.5];

export function VoiceAssistant({
  state,
  audioLevel,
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
    state === "listening" || state === "speaking" || state === "muted" || state === "connecting";
  const isListening = state === "listening";
  const isSpeaking = state === "speaking";
  const isMuted = state === "muted";
  const isConnecting = state === "connecting";
  const isError = state === "error";

  const clampedLevel = Math.max(0.08, Math.min(1, audioLevel));

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-4 rounded-3xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-5 shadow-xs",
        className
      )}
    >
      {/* Equalizer bars driven by real audioLevel when active */}
      <div
        className="flex h-12 items-center justify-center gap-1.5"
        aria-hidden="true"
      >
        {BAR_WEIGHTS.map((weight, idx) => {
          const activeHeight =
            isListening || isSpeaking
              ? Math.round(12 + clampedLevel * weight * 34)
              : isConnecting
                ? 14
                : 8;

          return (
            <span
              key={idx}
              style={{ height: `${activeHeight}px` }}
              className={cn(
                "w-1.5 rounded-full transition-all duration-150",
                isSpeaking
                  ? "bg-[var(--mn-warm-accent)]"
                  : isListening
                    ? "bg-[var(--mn-primary)]"
                    : isMuted
                      ? "bg-[var(--mn-muted-text)]/40"
                      : isError
                        ? "bg-[var(--mn-danger)]/60"
                        : "bg-[var(--mn-border)]"
              )}
            />
          );
        })}
      </div>

      {/* Primary Mic / Call Button */}
      <div className="relative flex items-center justify-center">
        {isListening && (
          <span
            className="animate-pulse-ring absolute h-20 w-20 rounded-full bg-[var(--mn-primary)]/25"
            aria-hidden="true"
          />
        )}
        {isSpeaking && (
          <span
            className="animate-pulse-ring absolute h-20 w-20 rounded-full bg-[var(--mn-warm-accent)]/30"
            aria-hidden="true"
          />
        )}

        <button
          type="button"
          disabled={disabled || isConnecting}
          onClick={isActive ? onStop : onStart}
          aria-label={isActive ? stopLabel : startLabel}
          className={cn(
            "relative z-10 flex h-20 w-20 items-center justify-center rounded-full shadow-md transition-transform active:scale-95 cursor-pointer disabled:opacity-60",
            isActive
              ? "bg-[var(--mn-danger)] text-white hover:bg-[#9c3025]"
              : "bg-[var(--mn-primary)] text-white hover:bg-[var(--mn-primary-hover)]"
          )}
        >
          {isConnecting ? (
            <Loader2 className="h-8 w-8 animate-spin" />
          ) : isActive ? (
            <PhoneOff className="h-8 w-8" />
          ) : isError ? (
            <AlertCircle className="h-8 w-8" />
          ) : (
            <Mic className="h-8 w-8" />
          )}
        </button>
      </div>

      {/* Status text */}
      <div className="flex items-center gap-2 text-center">
        {isSpeaking && <Volume2 className="h-4 w-4 shrink-0 text-[var(--mn-warm-accent)]" />}
        <p className="text-sm font-semibold text-[var(--mn-dark-text)]">
          {statusLabel}
        </p>
      </div>

      {/* Secondary controls: Mute / Unmute when connected */}
      <div className="flex w-full items-center justify-center gap-3">
        {!isActive ? (
          <button
            type="button"
            disabled={disabled || isConnecting}
            onClick={onStart}
            className="min-h-11 flex-1 rounded-xl bg-[var(--mn-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--mn-primary-hover)] transition-colors cursor-pointer disabled:opacity-50"
          >
            {startLabel}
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
