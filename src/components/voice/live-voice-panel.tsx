"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowRight, ShieldCheck, MessageSquarePlus, Calculator } from "lucide-react";
import { VoiceAssistant } from "@/components/opensource/voice-assistant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useVoiceAgent } from "@/voice/voice-provider";
import { useTransactionDraft } from "@/transactions/transaction-provider";
import { useLocale } from "@/lib/i18n/locale-provider";
import { saveLocalSale } from "@/db/local-history";
import { cn } from "@/lib/cn";

export function LiveVoicePanel() {
  const router = useRouter();
  const { t, locale } = useLocale();
  const { draft, setReconciliation, dispatchEvent } = useTransactionDraft();
  const [calculating, setCalculating] = useState(false);
  const {
    state,
    audioLevel,
    transcripts,
    errorMessage,
    isConfigured,
    startSession,
    stopSession,
    toggleMute,
    simulateUserTranscript,
  } = useVoiceAgent();

  const handleCalculateAndSave = async () => {
    setCalculating(true);
    try {
      const res = await fetch("/api/sarvam/summarize-and-reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cropName: draft.cropName?.value ?? "Crop Sale",
          grossWeight: draft.grossWeight?.value,
          weightUnit: draft.weightUnit?.value ?? "quintal",
          ratePerUnit: draft.ratePerUnit?.value,
          rateUnit: draft.rateUnit?.value ?? "quintal",
          deductions: draft.deductions,
          payments: draft.payments,
        }),
      });
      const data = await res.json();
      if (res.ok && data.breakdown) {
        const saleId = `sale_${Date.now()}`;
        saveLocalSale({
          id: saleId,
          cropName: data.cropName,
          createdAt: new Date().toISOString(),
          weightLabel: data.weightLabel,
          rateLabel: data.rateLabel,
          receiptSource: "voice",
          breakdown: data.breakdown,
          source: "local-trial",
        });
        window.dispatchEvent(new Event("mandi-nyay-history-change"));
        dispatchEvent({
          type: "SALE_SAVED",
          saleId,
          timestamp: new Date().toISOString(),
        });
        setReconciliation(data.breakdown);
        router.push("/reconcile");
      }
    } finally {
      setCalculating(false);
    }
  };

  const calcSaveLabel =
    locale === "hi"
      ? "पक्की पर्ची बनाएं व सहेजें"
      : locale === "mr"
        ? "पक्की पावती बनवा व जतन करा"
        : "Calculate & Save Receipt";

  const statusLabel = t.voice.states[state];

  return (
    <div className="space-y-5">
      {/* Explicit Mic Permission / Transparency Banner */}
      <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-soft-green)] px-4 py-3 text-xs font-medium text-[var(--mn-dark-text)]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
        <span>{t.voice.micNotice}</span>
      </div>

      {/* Preview Mode Notice if Sarvam env vars are not set */}
      {isConfigured === false && (
        <div className="rounded-2xl border border-[var(--mn-warm-accent)]/60 bg-[var(--mn-warm-accent-soft)] p-4 text-xs text-[var(--mn-dark-text)]">
          <p className="font-bold">{t.voice.notConfiguredTitle}</p>
          <p className="mt-1 leading-relaxed text-[var(--mn-muted-text)]">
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
          className="flex items-start gap-2 rounded-2xl border border-[var(--mn-danger)]/30 bg-[var(--mn-danger-soft)] p-3.5 text-xs text-[var(--mn-danger)]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Live Captured Draft Preview */}
      {(draft.cropName ||
        draft.grossWeight ||
        draft.ratePerUnit ||
        draft.deductions.length > 0 ||
        draft.payments.length > 0) && (
        <Card className="border-[var(--mn-primary)]/30 bg-[var(--mn-soft-green)]/40">
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-bold text-[var(--mn-primary)]">
              {t.voice.capturedTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2 text-xs">
              {draft.cropName && (
                <span className="rounded-xl bg-[var(--mn-surface)] px-3 py-1.5 font-semibold border border-[var(--mn-border)]">
                  {draft.cropName.value}
                </span>
              )}
              {draft.grossWeight && (
                <span className="rounded-xl bg-[var(--mn-surface)] px-3 py-1.5 font-semibold border border-[var(--mn-border)]">
                  {draft.grossWeight.value} {draft.weightUnit?.value ?? "kg"}
                </span>
              )}
              {draft.ratePerUnit && (
                <span className="rounded-xl bg-[var(--mn-surface)] px-3 py-1.5 font-semibold border border-[var(--mn-border)]">
                  ₹{draft.ratePerUnit.value}/{draft.rateUnit?.value ?? "quintal"}
                </span>
              )}
              {draft.deductions.map((d) => (
                <span
                  key={d.id}
                  className="rounded-xl bg-[var(--mn-warm-accent-soft)] px-3 py-1.5 font-semibold border border-[var(--mn-warm-accent)]/40"
                >
                  -{d.label}: {d.amountOrQty}
                </span>
              ))}
              {draft.payments.map((p) => (
                <span
                  key={p.id}
                  className="rounded-xl bg-[var(--mn-surface)] px-3 py-1.5 font-bold text-[var(--mn-primary)] border border-[var(--mn-primary)]/30"
                >
                  ₹{p.amount}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2">
              <Button
                type="button"
                size="lg"
                disabled={calculating}
                onClick={() => void handleCalculateAndSave()}
                className="w-full"
              >
                <Calculator className="h-4 w-4" />
                <span>{calculating ? "..." : calcSaveLabel}</span>
              </Button>
              <Link
                href="/review"
                className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] px-4 py-2 text-xs font-semibold text-[var(--mn-dark-text)]"
              >
                <span>{t.voice.actions.reviewDraft}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* One-Tap Sample Voice Phrases */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-bold text-[var(--mn-muted-text)]">
            {t.voice.sampleTitle}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {t.voice.samples.map((phrase, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => simulateUserTranscript(phrase)}
              className="flex w-full items-start gap-2.5 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] p-3 text-left text-xs leading-relaxed text-[var(--mn-dark-text)] hover:bg-[var(--mn-soft-green)]/40 cursor-pointer"
            >
              <MessageSquarePlus className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
              <span>“{phrase}”</span>
            </button>
          ))}
        </CardContent>
      </Card>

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
            <div className="space-y-2 rounded-xl bg-[var(--mn-background)] p-3.5 text-xs leading-relaxed text-[var(--mn-muted-text)]">
              <p>{t.voice.transcriptEmpty}</p>
              <p className="font-medium text-[var(--mn-primary)]">{t.voice.promptHint}</p>
            </div>
          ) : (
            <ul className="max-h-60 space-y-2.5 overflow-y-auto pr-1">
              {transcripts.map((entry) => (
                <li
                  key={entry.id}
                  className={cn(
                    "rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed",
                    entry.role === "user"
                      ? "ml-6 bg-[var(--mn-soft-green)] text-[var(--mn-dark-text)]"
                      : "mr-6 border border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-dark-text)]"
                  )}
                >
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
