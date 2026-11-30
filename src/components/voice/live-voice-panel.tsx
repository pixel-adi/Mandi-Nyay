"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  MessageSquarePlus,
  Calculator,
  Camera,
  TrendingUp,
} from "lucide-react";
import { VoiceAssistant } from "@/components/opensource/voice-assistant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProvenanceBadge } from "@/components/ui/provenance-badge";
import { useVoiceAgent } from "@/voice/voice-provider";
import { useTransactionDraft } from "@/transactions/transaction-provider";
import { useLocale } from "@/lib/i18n/locale-provider";
import { saveLocalSale } from "@/db/local-history";
import { getRateHealthTier } from "@/lib/rates/mandi-rates";
import { cn } from "@/lib/cn";

export function LiveVoicePanel() {
  const router = useRouter();
  const { t, locale } = useLocale();
  const { draft, setReconciliation, dispatchEvent } = useTransactionDraft();
  const [calculating, setCalculating] = useState(false);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [receiptMergedNote, setReceiptMergedNote] = useState<string | null>(
    null
  );
  const chatEndRef = useRef<HTMLDivElement>(null);
  const {
    state,
    audioLevel,
    transcripts,
    errorMessage,
    isConfigured,
    liveBreakdown,
    mandiRateContext,
    shouldPromptReceiptPhoto,
    weightCutPct,
    autoSaveRequested,
    clearAutoSaveFlag,
    startSession,
    stopSession,
    toggleMute,
    simulateUserTranscript,
  } = useVoiceAgent();

  const autoStartedRef = useRef(false);
  useEffect(() => {
    if (autoStartedRef.current) return;
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("autostart") === "1" && isConfigured && state === "disconnected") {
      autoStartedRef.current = true;
      navigator.vibrate?.(15);
      void startSession();
    }
  }, [autoStartedRef, isConfigured, startSession, state]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [transcripts.length]);

  const handleCalculateAndSave = useCallback(async () => {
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
  }, [dispatchEvent, draft, router, setReconciliation]);

  useEffect(() => {
    if (autoSaveRequested && !calculating) {
      clearAutoSaveFlag();
      const tId = window.setTimeout(() => {
        void handleCalculateAndSave();
      }, 0);
      return () => window.clearTimeout(tId);
    }
  }, [autoSaveRequested, calculating, clearAutoSaveFlag, handleCalculateAndSave]);

  const handleInlineReceiptUpload = async (file: File) => {
    setUploadingReceipt(true);
    setReceiptMergedNote(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/receipts/analyze", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        extraction?: {
          fields?: {
            cropName?: string;
            grossWeight?: string;
            ratePerUnit?: string;
          };
        };
      };
      if (res.ok && data.extraction?.fields) {
        const now = new Date().toISOString();
        const fields = data.extraction.fields;
        if (fields.cropName) {
          dispatchEvent({
            type: "SALE_FIELD_UPDATED",
            field: "cropName",
            value: fields.cropName,
            source: "receipt",
            timestamp: now,
          });
        }
        if (fields.grossWeight) {
          dispatchEvent({
            type: "SALE_FIELD_UPDATED",
            field: "grossWeight",
            value: fields.grossWeight,
            source: "receipt",
            timestamp: now,
          });
        }
        if (fields.ratePerUnit) {
          dispatchEvent({
            type: "SALE_FIELD_UPDATED",
            field: "ratePerUnit",
            value: fields.ratePerUnit,
            source: "receipt",
            timestamp: now,
          });
        }
        dispatchEvent({
          type: "RECEIPT_ANALYZED",
          receiptId: `rcpt_${Date.now()}`,
          detectedFieldsCount: Object.keys(fields).length,
          timestamp: now,
        });
        setReceiptMergedNote(
          locale === "hi"
            ? "पर्ची के आंकड़े जुड़ गए हैं!"
            : "Receipt details merged into draft!"
        );
      }
    } finally {
      setUploadingReceipt(false);
    }
  };

  const calcSaveLabel = t.voice.actions.calcAndSave;

  const statusLabel = t.voice.states[state];

  const qtyDeduction = draft.deductions.find((d) => d.kind === "quantity");
  const moneyDeduction = draft.deductions.find((d) => d.kind !== "quantity");
  const firstPayment = draft.payments[0];

  const checklist = [
    {
      label: t.voice.checklistLabels.crop,
      value: draft.cropName?.value,
      confirmed: Boolean(draft.cropName?.confirmed),
    },
    {
      label: t.voice.checklistLabels.quantity,
      value: draft.grossWeight
        ? `${draft.grossWeight.value} ${draft.weightUnit?.value ?? "quintal"}`
        : undefined,
      confirmed: Boolean(draft.grossWeight?.confirmed),
    },
    {
      label: t.voice.checklistLabels.rate,
      value: draft.ratePerUnit
        ? `₹${draft.ratePerUnit.value}/${draft.rateUnit?.value ?? "quintal"}`
        : undefined,
      confirmed: Boolean(draft.ratePerUnit?.confirmed),
    },
    {
      label: t.voice.checklistLabels.weightCut,
      value: qtyDeduction ? `${qtyDeduction.amountOrQty} kg` : undefined,
      confirmed: Boolean(qtyDeduction?.confirmed),
    },
    {
      label: t.voice.checklistLabels.transportFee,
      value: moneyDeduction ? `₹${moneyDeduction.amountOrQty}` : undefined,
      confirmed: Boolean(moneyDeduction?.confirmed),
    },
    {
      label: t.voice.checklistLabels.amountPaid,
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

  const isConversing = transcripts.length > 0;

  return (
    <div className="space-y-4">
      {/* Explicit Mic Permission / Transparency Banner (compact when conversing) */}
      {!isConversing && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-[var(--mn-soft-green)] px-4 py-3 text-xs font-medium text-[var(--mn-dark-text)]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
          <span>{t.voice.micNotice}</span>
        </div>
      )}

      {/* Preview Mode Notice if Sarvam env vars are not set */}
      {isConfigured === false && (
        <div className="rounded-2xl bg-[var(--mn-warm-accent-soft)] p-4 text-xs text-[var(--mn-dark-text)]">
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
          className="flex items-start gap-2 rounded-2xl bg-[var(--mn-danger-soft)] p-3.5 text-xs text-[var(--mn-danger)]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* PRIMARY FOCUS: Auto-Scrolling Live Conversation Stream (Bigger Readable Text) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-bold">{t.voice.transcriptTitle}</CardTitle>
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
            <div className="space-y-2 rounded-2xl bg-[var(--mn-background)] p-4 text-sm leading-relaxed text-[var(--mn-muted-text)]">
              <p>{t.voice.transcriptEmpty}</p>
              <p className="font-semibold text-[var(--mn-primary)]">{t.voice.promptHint}</p>
            </div>
          ) : (
            <ul className="max-h-72 space-y-3 overflow-y-auto pr-1">
              {transcripts.map((entry) => (
                <li
                  key={entry.id}
                  className={cn(
                    "rounded-2xl px-4 py-3 text-base leading-relaxed",
                    entry.role === "user"
                      ? "ml-6 bg-[var(--mn-soft-green)] font-medium text-[var(--mn-dark-text)]"
                      : "mr-4 bg-[var(--mn-background)] text-[var(--mn-dark-text)] shadow-xs"
                  )}
                >
                  {entry.content}
                </li>
              ))}
              <div ref={chatEndRef} />
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Live Gov Agmarknet Rate (3-tier color coded) + Live Calculation + Inline Parchi Prompt */}
      {(mandiRateContext || liveBreakdown || shouldPromptReceiptPhoto) && (
        <div className="space-y-3">
          {mandiRateContext && (() => {
            const rateTier =
              typeof mandiRateContext.userRate === "number"
                ? getRateHealthTier(
                    mandiRateContext.userRate,
                    mandiRateContext.modalPrice,
                    mandiRateContext.mspFloor
                  )
                : null;
            return (
              <div
                className={cn(
                  "rounded-3xl p-4 text-sm shadow-xs",
                  rateTier ? `${rateTier.bgClass} ${rateTier.textClass}` : "mn-tint-green text-[var(--mn-dark-text)]"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-bold">
                    <TrendingUp className="h-4 w-4 shrink-0" />
                    <span>
                      {mandiRateContext.mandiName} • {mandiRateContext.commodity}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                      rateTier ? rateTier.pillClass : "bg-white text-[var(--mn-primary)]"
                    )}
                  >
                    {rateTier
                      ? rateTier.tier === "good"
                        ? "Good Rate"
                        : rateTier.tier === "okayish"
                          ? "Okayish"
                          : "Low Rate"
                      : mandiRateContext.source === "live_agmarknet"
                        ? "Gov Agmarknet"
                        : "Mandi Ref"}
                  </span>
                </div>
                <p className="mt-1.5 font-semibold tabular-nums">
                  Modal: ₹{mandiRateContext.modalPrice.toLocaleString("en-IN")}/q
                  {mandiRateContext.mspFloor
                    ? ` • MSP: ₹${mandiRateContext.mspFloor.toLocaleString("en-IN")}`
                    : ""}
                  {typeof mandiRateContext.rateDeltaVsModal === "number" && (
                    <span className="ml-1.5 font-bold">
                      ({mandiRateContext.rateDeltaVsModal >= 0 ? "+" : ""}₹
                      {mandiRateContext.rateDeltaVsModal} vs yours)
                    </span>
                  )}
                </p>
              </div>
            );
          })()}

          {liveBreakdown && (
            <div className="mn-neu-card rounded-3xl p-4 text-sm space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--mn-dark-text)]">
                  {locale === "hi" ? "लाइव हिसाब" : "Live Calculation"}
                </span>
                {weightCutPct > 2 && (
                  <span className="rounded-full bg-[var(--mn-danger-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--mn-danger)]">
                    {weightCutPct}% cut (&gt;2%)
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[var(--mn-background)] p-3 text-center tabular-nums">
                <div>
                  <p className="text-[11px] text-[var(--mn-muted-text)]">
                    {locale === "hi" ? "मिलने थे" : "Payable"}
                  </p>
                  <p className="text-base font-extrabold text-[var(--mn-primary)]">
                    ₹{liveBreakdown.expectedPayment}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--mn-muted-text)]">
                    {locale === "hi" ? "मिले" : "Paid"}
                  </p>
                  <p className="text-base font-extrabold text-[var(--mn-dark-text)]">
                    ₹{liveBreakdown.totalReceived}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--mn-muted-text)]">
                    {locale === "hi" ? "अंतर" : "Diff"}
                  </p>
                  <p className="text-base font-extrabold text-[var(--mn-danger)]">
                    ₹{liveBreakdown.difference}
                  </p>
                </div>
              </div>
            </div>
          )}

          {shouldPromptReceiptPhoto && (
            <div className="mn-tint-amber rounded-3xl p-4 text-sm space-y-2.5">
              <p className="font-bold text-[#6E470C]">
                {locale === "hi"
                  ? "पर्ची की फ़ोटो अपलोड करें (कटौती जांचने के लिए)"
                  : "Upload Mandi Parchi Photo (to verify deductions)"}
              </p>
              <label className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-bold text-[var(--mn-primary)] shadow-xs cursor-pointer hover:bg-[var(--mn-soft-green)]/30">
                <Camera className="h-4 w-4" />
                <span>
                  {uploadingReceipt
                    ? "..."
                    : locale === "hi"
                      ? "पर्ची की फ़ोटो चुनें / खींचें"
                      : "Capture / Upload Parchi"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleInlineReceiptUpload(f);
                  }}
                />
              </label>
              {receiptMergedNote && (
                <p className="font-semibold text-[var(--mn-primary)]">
                  ✓ {receiptMergedNote}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Captured Details Summary & Save CTA (shown only once fields exist) */}
      {filledCount > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-bold text-[var(--mn-primary)]">
              {t.voice.capturedTitle}
            </CardTitle>
            <span className="rounded-full bg-[var(--mn-soft-green)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--mn-primary)]">
              {filledCount} / 6
            </span>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="divide-y divide-black/[0.05]">
              {checklist.map((row) => (
                <div
                  key={row.label}
                  className="flex min-h-9 items-center justify-between gap-2 py-1.5 text-xs"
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

            <div className="grid grid-cols-2 gap-2 pt-1">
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
                className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-2xl bg-[var(--mn-background)] px-3 py-2 text-xs font-semibold text-[var(--mn-dark-text)]"
              >
                <span>{t.voice.actions.reviewDraft}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sample Voice Phrases — Hidden during active conversation to keep UI clean */}
      {!isConversing && (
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
                className="flex w-full items-start gap-2.5 rounded-2xl bg-[var(--mn-background)] p-3.5 text-left text-sm leading-relaxed text-[var(--mn-dark-text)] hover:bg-[var(--mn-soft-green)]/40 cursor-pointer"
              >
                <MessageSquarePlus className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
                <span>“{phrase}”</span>
              </button>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
