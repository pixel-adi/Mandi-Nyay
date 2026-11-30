"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  MessageSquarePlus,
  Calculator,
  Check,
} from "lucide-react";
import { VoiceAssistant } from "@/components/opensource/voice-assistant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProvenanceBadge } from "@/components/ui/provenance-badge";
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

  const qtyDeduction = draft.deductions.find((d) => d.kind === "quantity");
  const moneyDeduction = draft.deductions.find((d) => d.kind !== "quantity");
  const firstPayment = draft.payments[0];

  const checklist = [
    {
      label:
        locale === "hi" ? "फसल" : locale === "mr" ? "पीक" : "Crop",
      value: draft.cropName?.value,
      confirmed: Boolean(draft.cropName?.confirmed),
    },
    {
      label:
        locale === "hi" ? "वजन" : locale === "mr" ? "वजन" : "Quantity",
      value: draft.grossWeight
        ? `${draft.grossWeight.value} ${draft.weightUnit?.value ?? "quintal"}`
        : undefined,
      confirmed: Boolean(draft.grossWeight?.confirmed),
    },
    {
      label:
        locale === "hi" ? "भाव" : locale === "mr" ? "दर" : "Rate",
      value: draft.ratePerUnit
        ? `₹${draft.ratePerUnit.value}/${draft.rateUnit?.value ?? "quintal"}`
        : undefined,
      confirmed: Boolean(draft.ratePerUnit?.confirmed),
    },
    {
      label:
        locale === "hi"
          ? "वजन कटौती"
          : locale === "mr"
            ? "वजन कपात"
            : "Weight Cut",
      value: qtyDeduction ? `${qtyDeduction.amountOrQty} kg` : undefined,
      confirmed: Boolean(qtyDeduction?.confirmed),
    },
    {
      label:
        locale === "hi"
          ? "भाड़ा / खर्च"
          : locale === "mr"
            ? "भाडे / खर्च"
            : "Transport / Fee",
      value: moneyDeduction ? `₹${moneyDeduction.amountOrQty}` : undefined,
      confirmed: Boolean(moneyDeduction?.confirmed),
    },
    {
      label:
        locale === "hi"
          ? "मिली रकम"
          : locale === "mr"
            ? "मिळालेली रक्कम"
            : "Amount Paid",
      value: firstPayment ? `₹${firstPayment.amount}` : undefined,
      confirmed: Boolean(firstPayment?.confirmed),
    },
  ];

  const filledCount = checklist.filter((c) => Boolean(c.value)).length;

  const confirmAllCaptured = () => {
    const now = new Date().toISOString();
    if (draft.cropName) {
      dispatchEvent({ type: "SALE_FIELD_CONFIRMED", field: "cropName", timestamp: now });
    }
    if (draft.grossWeight) {
      dispatchEvent({ type: "SALE_FIELD_CONFIRMED", field: "grossWeight", timestamp: now });
    }
    if (draft.ratePerUnit) {
      dispatchEvent({ type: "SALE_FIELD_CONFIRMED", field: "ratePerUnit", timestamp: now });
    }
  };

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

      {/* 6-Field Live Checklist with Provenance Badges */}
      <Card className="border-[var(--mn-primary)]/25">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-bold text-[var(--mn-primary)]">
            {t.voice.capturedTitle}
          </CardTitle>
          <span className="rounded-full bg-[var(--mn-soft-green)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--mn-primary)]">
            {filledCount} / 6
          </span>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="divide-y divide-[var(--mn-border)]/70">
            {checklist.map((row) => (
              <div
                key={row.label}
                className="flex min-h-10 items-center justify-between gap-2 py-1.5 text-xs"
              >
                <span className="text-[var(--mn-muted-text)]">{row.label}</span>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "font-semibold tabular-nums",
                      row.value
                        ? "text-[var(--mn-dark-text)]"
                        : "text-[var(--mn-muted-text)]/50"
                    )}
                  >
                    {row.value ?? "—"}
                  </span>
                  {row.value && (
                    <ProvenanceBadge
                      kind={row.confirmed ? "confirmed" : "heard"}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          {filledCount > 0 && (
            <div className="mt-3 space-y-2.5 rounded-2xl border-2 border-[var(--mn-primary)]/40 bg-[var(--mn-soft-green)]/50 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--mn-primary)] text-white">
                    <Check className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold text-[var(--mn-primary)]">
                      {locale === "hi"
                        ? "समझ गया"
                        : locale === "mr"
                          ? "समजले"
                          : "Understood"}
                    </p>
                    <p className="text-xs font-bold text-[var(--mn-dark-text)]">
                      {locale === "hi"
                        ? "नई बिक्री का हिसाब"
                        : locale === "mr"
                          ? "नवीन विक्रीचा हिशोब"
                          : "New Crop Sale Hisaab"}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[var(--mn-surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--mn-primary)] border border-[var(--mn-primary)]/20">
                  {locale === "hi"
                    ? "भाषा: हिंदी"
                    : locale === "mr"
                      ? "भाषा: मराठी"
                      : "Lang: EN"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  size="default"
                  disabled={calculating}
                  onClick={() => {
                    confirmAllCaptured();
                    void handleCalculateAndSave();
                  }}
                  className="w-full"
                >
                  <Calculator className="h-4 w-4" />
                  <span>{calculating ? "..." : calcSaveLabel}</span>
                </Button>
                <Link
                  href="/review"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] px-3 py-2 text-xs font-semibold text-[var(--mn-dark-text)]"
                >
                  <span>{t.voice.actions.reviewDraft}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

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
