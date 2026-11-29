"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, ShieldCheck } from "lucide-react";
import { VoiceAssistant } from "@/components/opensource/voice-assistant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useVoiceAgent } from "@/voice/voice-provider";
import { useTransactionDraft } from "@/transactions/transaction-provider";
import { useLocale } from "@/lib/i18n/locale-provider";
import { cn } from "@/lib/cn";

export function LiveVoicePanel() {
  const { t } = useLocale();
  const { draft } = useTransactionDraft();
  const {
    state,
    audioLevel,
    transcripts,
    errorMessage,
    isConfigured,
    startSession,
    stopSession,
    toggleMute,
  } = useVoiceAgent();

  const statusLabel = t.voice.states[state];

  return (
    <div className="space-y-4">
      {/* Explicit Mic Permission / Transparency Banner */}
      <div className="flex items-center gap-2 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-soft-green)] px-3 py-2 text-xs text-[var(--mn-dark-text)]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
        <span>{t.voice.micNotice}</span>
      </div>

      {/* Sarvam Config Notice if env vars are not yet set */}
      {isConfigured === false && (
        <div className="rounded-2xl border border-[var(--mn-warm-accent)] bg-[var(--mn-warm-accent-soft)] p-3.5 text-xs text-[var(--mn-dark-text)]">
          <p className="font-bold">{t.voice.notConfiguredTitle}</p>
          <p className="mt-1 text-[var(--mn-muted-text)]">
            {t.voice.notConfiguredDesc}
          </p>
        </div>
      )}

      {/* OpenSourceUI Voice Assistant Control */}
      <VoiceAssistant
        state={state}
        audioLevel={audioLevel}
        statusLabel={statusLabel}
        startLabel={t.voice.actions.start}
        stopLabel={t.voice.actions.stop}
        muteLabel={t.voice.actions.mute}
        unmuteLabel={t.voice.actions.unmute}
        onStart={() => void startSession()}
        onStop={() => void stopSession()}
        onToggleMute={toggleMute}
      />

      {/* Error Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-[var(--mn-danger)]/30 bg-[var(--mn-danger-soft)] p-3 text-xs text-[var(--mn-danger)]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Live Captured Draft Preview (if any fields captured) */}
      {(draft.cropName ||
        draft.grossWeight ||
        draft.ratePerUnit ||
        draft.deductions.length > 0 ||
        draft.payments.length > 0) && (
        <Card className="border-[var(--mn-primary)]/30 bg-[var(--mn-soft-green)]/40">
          <CardHeader className="pb-1">
            <CardTitle className="text-xs uppercase tracking-wide text-[var(--mn-primary)]">
              Captured Draft (Unconfirmed)
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 text-xs">
            {draft.cropName && (
              <span className="rounded-lg bg-[var(--mn-surface)] px-2.5 py-1 font-medium border border-[var(--mn-border)]">
                {draft.cropName.value}
              </span>
            )}
            {draft.grossWeight && (
              <span className="rounded-lg bg-[var(--mn-surface)] px-2.5 py-1 font-medium border border-[var(--mn-border)]">
                {draft.grossWeight.value} {draft.weightUnit?.value ?? "kg"}
              </span>
            )}
            {draft.ratePerUnit && (
              <span className="rounded-lg bg-[var(--mn-surface)] px-2.5 py-1 font-medium border border-[var(--mn-border)]">
                ₹{draft.ratePerUnit.value}/{draft.rateUnit?.value ?? "quintal"}
              </span>
            )}
            {draft.deductions.map((d) => (
              <span
                key={d.id}
                className="rounded-lg bg-[var(--mn-warm-accent-soft)] px-2.5 py-1 font-medium border border-[var(--mn-warm-accent)]/40"
              >
                -{d.label}: {d.amountOrQty}
              </span>
            ))}
            {draft.payments.map((p) => (
              <span
                key={p.id}
                className="rounded-lg bg-[var(--mn-surface)] px-2.5 py-1 font-semibold text-[var(--mn-primary)] border border-[var(--mn-primary)]/30"
              >
                Paid: ₹{p.amount}
              </span>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Live Transcripts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-sm">{t.voice.transcriptTitle}</CardTitle>
          <Link
            href="/review"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--mn-primary)] hover:underline"
          >
            <span>{t.voice.actions.reviewDraft}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {transcripts.length === 0 ? (
            <div className="space-y-2 rounded-xl bg-[var(--mn-background)] p-3 text-xs text-[var(--mn-muted-text)]">
              <p>{t.voice.transcriptEmpty}</p>
              <p className="font-medium text-[var(--mn-primary)]">{t.voice.promptHint}</p>
            </div>
          ) : (
            <ul className="max-h-60 space-y-2 overflow-y-auto pr-1">
              {transcripts.map((entry) => (
                <li
                  key={entry.id}
                  className={cn(
                    "rounded-xl px-3 py-2 text-xs leading-relaxed",
                    entry.role === "user"
                      ? "ml-6 bg-[var(--mn-soft-green)] text-[var(--mn-dark-text)]"
                      : "mr-6 border border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-dark-text)]"
                  )}
                >
                  <span className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wide text-[var(--mn-muted-text)]">
                    {entry.role === "user" ? "Farmer" : "Mandi Nyay"}
                  </span>
                  {entry.content}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
