"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  MessageSquarePlus,
  Calculator,
  Camera,
  Send,
  Trash2,
  TrendingUp,
  Volume2,
  MessageSquare,
  Plus,
  Mic,
  MicOff,
  Square,
  X,
} from "lucide-react";
import { VoiceAssistant } from "@/components/opensource/voice-assistant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProvenanceBadge } from "@/components/ui/provenance-badge";
import { useVoiceAgent } from "@/voice/voice-provider";
import { useTransactionDraft } from "@/transactions/transaction-provider";
import { useLocale } from "@/lib/i18n/locale-provider";
import { loadLocalSales, saveLocalSale } from "@/db/local-history";
import { reconcileSale } from "@/finance/engine";
import type { TransactionEvent } from "@/transactions/events";
import { applyTransactionEvent } from "@/transactions/reducer";
import { compareReceiptWithDraft, type ReceiptFieldComparison } from "@/receipts/comparator";
import { getRateHealthTier } from "@/lib/rates/mandi-rates";
import { formatINRCompact } from "@/lib/finance/format-inr";
import { cn } from "@/lib/cn";

export function LiveVoicePanel() {
  const router = useRouter();
  const { t, locale } = useLocale();
  const { draft, setReconciliation, dispatchEvent } = useTransactionDraft();
  const [calculating, setCalculating] = useState(false);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [receiptMergedNote, setReceiptMergedNote] = useState<string | null>(null);
  const [receiptConflicts, setReceiptConflicts] = useState<ReceiptFieldComparison[]>([]);
  const [showParchiQuickFix, setShowParchiQuickFix] = useState(false);
  const [quickWeight, setQuickWeight] = useState("");
  const [quickRate, setQuickRate] = useState("");
  const [quickPaid, setQuickPaid] = useState("");
  const [manualInput, setManualInput] = useState("");
  const [showDetailsTable, setShowDetailsTable] = useState(false);
  const [showChatsSheet, setShowChatsSheet] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const {
    state,
    audioLevel,
    isMuted,
    usingFallbackMic,
    interimTranscript,
    transcripts,
    savedChats,
    activeChatId,
    errorMessage,
    isConfigured,
    liveBreakdown,
    mandiRateContext,
    unitConversion,
    apmcAlerts,
    sanityWarnings,
    buyerQuestion,
    shouldPromptReceiptPhoto,
    weightCutPct,
    autoSaveRequested,
    showBuyerRequested,
    navigateTarget,
    clearAutoSaveFlag,
    clearShowBuyerFlag,
    clearNavigateTarget,
    startSession,
    stopSession,
    toggleMute,
    startNewChat,
    loadChat,
    deleteChat,
    seedChatFromSale,
    refreshBreakdownFromDraft,
    speakText,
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
  }, [isConfigured, startSession, state]);

  const deepLinkHandledRef = useRef(false);
  useEffect(() => {
    if (deepLinkHandledRef.current || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const chatParam = params.get("chat");
    const saleParam = params.get("sale");
    if (chatParam && savedChats.length > 0) {
      deepLinkHandledRef.current = true;
      const tId = window.setTimeout(() => loadChat(chatParam), 0);
      return () => window.clearTimeout(tId);
    }
    if (saleParam) {
      const targetSale = loadLocalSales().find((s) => s.id === saleParam);
      if (targetSale) {
        deepLinkHandledRef.current = true;
        const tId = window.setTimeout(() => seedChatFromSale(targetSale), 0);
        return () => window.clearTimeout(tId);
      }
    }
  }, [savedChats, loadChat, seedChatFromSale]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [transcripts.length, liveBreakdown, mandiRateContext, uploadedPreviewUrl]);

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
          voiceChatId: activeChatId,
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
    } catch {
      if (liveBreakdown) {
        const saleId = `sale_${Date.now()}`;
        saveLocalSale({
          id: saleId,
          cropName: draft.cropName?.value ?? "Crop Sale",
          createdAt: new Date().toISOString(),
          weightLabel: draft.grossWeight?.value
            ? `${draft.grossWeight.value} ${draft.weightUnit?.value ?? "quintal"}`
            : undefined,
          rateLabel: draft.ratePerUnit?.value
            ? `₹${draft.ratePerUnit.value}/${draft.rateUnit?.value ?? "quintal"}`
            : undefined,
          receiptSource: "voice",
          voiceChatId: activeChatId,
          breakdown: liveBreakdown,
          source: "local-trial",
        });
        window.dispatchEvent(new Event("mandi-nyay-history-change"));
        setReconciliation(liveBreakdown);
        router.push("/reconcile");
      } else if (draft.grossWeight?.value && draft.ratePerUnit?.value) {
        const localBd = reconcileSale({
          items: [
            {
              cropName: draft.cropName?.value ?? "Crop Sale",
              grossWeight: draft.grossWeight.value,
              weightUnit: draft.weightUnit?.value ?? "quintal",
              ratePerUnit: draft.ratePerUnit.value,
              rateUnit: draft.rateUnit?.value ?? "quintal",
            },
          ],
          deductions: draft.deductions,
          payments: draft.payments,
        });
        setReconciliation(localBd);
        router.push("/reconcile");
      }
    } finally {
      setCalculating(false);
    }
  }, [activeChatId, dispatchEvent, draft, liveBreakdown, router, setReconciliation]);

  useEffect(() => {
    if (autoSaveRequested && !calculating) {
      clearAutoSaveFlag();
      const tId = window.setTimeout(() => {
        void handleCalculateAndSave();
      }, 0);
      return () => window.clearTimeout(tId);
    }
  }, [autoSaveRequested, calculating, clearAutoSaveFlag, handleCalculateAndSave]);

  useEffect(() => {
    if (showBuyerRequested && !calculating) {
      clearShowBuyerFlag();
      const tId = window.setTimeout(async () => {
        if (liveBreakdown) {
          setReconciliation(liveBreakdown);
          router.push("/reconcile?proof=1");
        } else {
          await handleCalculateAndSave();
        }
      }, 0);
      return () => window.clearTimeout(tId);
    }
  }, [
    showBuyerRequested,
    calculating,
    clearShowBuyerFlag,
    handleCalculateAndSave,
    liveBreakdown,
    router,
    setReconciliation,
  ]);

  useEffect(() => {
    if (navigateTarget) {
      const target = navigateTarget;
      clearNavigateTarget();
      router.push(target);
    }
  }, [navigateTarget, clearNavigateTarget, router]);

  const handleInlineReceiptUpload = async (file: File) => {
    setUploadingReceipt(true);
    setReceiptMergedNote(null);
    const localUrl = URL.createObjectURL(file);
    setUploadedPreviewUrl(localUrl);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/receipts/analyze", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        extraction?: {
          confidence?: number;
          fields?: {
            cropName?: string;
            grossWeight?: string;
            weightUnit?: "kg" | "quintal" | "tonne";
            ratePerUnit?: string;
            rateUnit?: "kg" | "quintal" | "tonne";
            transportDeduction?: string;
            totalPaid?: string;
          };
        };
      };
      if (res.ok && data.extraction?.fields) {
        const now = new Date().toISOString();
        const fields = data.extraction.fields;
        const fieldCount = Object.values(fields).filter(Boolean).length;
        const lowConf = (data.extraction.confidence ?? 0.9) < 0.6 || fieldCount < 2;
        if (lowConf) {
          setQuickWeight(fields.grossWeight ?? draft.grossWeight?.value ?? "");
          setQuickRate(fields.ratePerUnit ?? draft.ratePerUnit?.value ?? "");
          setQuickPaid(fields.totalPaid ?? draft.payments[0]?.amount ?? "");
          setShowParchiQuickFix(true);
        }
        const comparisons = compareReceiptWithDraft(
          draft,
          fields,
          data.extraction.confidence ?? 0.9
        );
        const conflicts = comparisons.filter((c) => c.status === "CONFLICT");
        setReceiptConflicts(conflicts);

        if (conflicts.length > 0 && state === "disconnected") {
          const first = conflicts[0];
          const conflictSpeech =
            locale === "hi"
              ? `ध्यान दें: आपने ${first.label} ${first.farmerValue} बताया, लेकिन पर्ची में ${first.receiptValue} लिखा है। नीचे सही मान चुनें।`
              : `Hold on — your spoken ${first.label} (${first.farmerValue}) differs from the parchi (${first.receiptValue}). Please choose which to keep below.`;
          speakText(conflictSpeech);
        } else if (conflicts.length === 0) {
          const receiptEvents: TransactionEvent[] = [];
          if (fields.cropName) {
            receiptEvents.push({
              type: "SALE_FIELD_UPDATED",
              field: "cropName",
              value: fields.cropName,
              source: "receipt",
              timestamp: now,
            });
          }
          if (fields.grossWeight) {
            receiptEvents.push({
              type: "SALE_FIELD_UPDATED",
              field: "grossWeight",
              value: fields.grossWeight,
              source: "receipt",
              timestamp: now,
            });
          }
          if (fields.weightUnit) {
            receiptEvents.push({
              type: "SALE_FIELD_UPDATED",
              field: "weightUnit",
              value: fields.weightUnit,
              source: "receipt",
              timestamp: now,
            });
          }
          if (fields.ratePerUnit) {
            receiptEvents.push({
              type: "SALE_FIELD_UPDATED",
              field: "ratePerUnit",
              value: fields.ratePerUnit,
              source: "receipt",
              timestamp: now,
            });
          }
          if (fields.rateUnit) {
            receiptEvents.push({
              type: "SALE_FIELD_UPDATED",
              field: "rateUnit",
              value: fields.rateUnit,
              source: "receipt",
              timestamp: now,
            });
          }
          if (fields.transportDeduction && Number(fields.transportDeduction) > 0) {
            receiptEvents.push({
              type: "SALE_DEDUCTION_ADDED",
              deduction: {
                id: `rcpt_tr_${Date.now()}`,
                label: "Transport / भाड़ा",
                kind: "transport",
                amountOrQty: fields.transportDeduction,
                confirmed: false,
              },
              timestamp: now,
            });
          }
          if (
            fields.totalPaid &&
            Number(fields.totalPaid) >= 0 &&
            draft.payments[0]?.amount !== fields.totalPaid
          ) {
            receiptEvents.push({
              type: "SALE_PAYMENT_ADDED",
              payment: {
                id: `rcpt_pay_${Date.now()}`,
                amount: fields.totalPaid,
                mode: "cash",
                confirmed: false,
              },
              replace: draft.payments.length > 0 && !draft.payments[0].confirmed,
              timestamp: now,
            });
          }

          let updatedDraft = draft;
          for (const ev of receiptEvents) {
            dispatchEvent(ev);
            updatedDraft = applyTransactionEvent(updatedDraft, ev);
          }
          refreshBreakdownFromDraft(updatedDraft);
        }
        dispatchEvent({
          type: "RECEIPT_ANALYZED",
          receiptId: `rcpt_${Date.now()}`,
          detectedFieldsCount: Object.keys(fields).length,
          timestamp: now,
        });
        setReceiptMergedNote(
          conflicts.length > 0
            ? locale === "hi"
              ? `पर्ची में ${conflicts.length} अंतर मिला — नीचे जांचें`
              : `${conflicts.length} mismatch found vs. spoken details`
            : locale === "hi"
              ? "पर्ची के आंकड़े जुड़ गए हैं!"
              : "Receipt details merged into conversation!"
        );
      } else {
        setShowParchiQuickFix(true);
      }
    } catch {
      setShowParchiQuickFix(true);
      setReceiptMergedNote(
        locale === "hi"
          ? "ऑफ़लाइन मोड: नीचे पर्ची के 3 नंबर भरें"
          : "Offline / blurry parchi — enter the 3 numbers below"
      );
    } finally {
      setUploadingReceipt(false);
    }
  };

  const statusLabel = t.voice.states[state];
  const qtyDeduction = draft.deductions.find((d) => d.kind === "quantity");
  const moneyDeduction = draft.deductions.find((d) => d.kind !== "quantity");
  const firstPayment = draft.payments[0];

  const checklist = [
    { label: t.voice.checklistLabels.crop, value: draft.cropName?.value, confirmed: Boolean(draft.cropName?.confirmed) },
    {
      label: t.voice.checklistLabels.quantity,
      value: draft.grossWeight?.value
        ? `${draft.grossWeight.value} ${draft.weightUnit?.value ?? "quintal"}`
        : undefined,
      confirmed: Boolean(draft.grossWeight?.confirmed),
    },
    {
      label: t.voice.checklistLabels.rate,
      value: draft.ratePerUnit?.value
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

  // Contextual quick-reply chips (Hick's Law: max 2-3 relevant chips)
  const quickChips: string[] = [];
  if (isConversing && !draft.ratePerUnit?.value) {
    quickChips.push(locale === "hi" ? "₹2,400 के भाव से बेचा" : "Rate ₹2,400 per quintal");
  }
  if (isConversing && !firstPayment?.amount) {
    quickChips.push(locale === "hi" ? "₹50,000 मिले" : "Received ₹50,000");
  }

  const renderTextInputBar = () => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const trimmed = manualInput.trim();
        if (!trimmed) return;
        setManualInput("");
        simulateUserTranscript(trimmed);
      }}
      className="flex items-center gap-1.5"
    >
      <input
        type="text"
        value={manualInput}
        onChange={(e) => setManualInput(e.target.value)}
        placeholder={
          locale === "hi"
            ? "यहाँ बोलकर या टाइप करके लिखें…"
            : locale === "mr"
              ? "येथे टाइप किंवा कीबोर्ड माइकने बोला…"
              : "Type or use keyboard mic…"
        }
        className="min-h-10 flex-1 rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-surface)] px-3.5 text-xs text-[var(--mn-dark-text)] placeholder:text-[var(--mn-muted-text)] focus:outline-none focus:ring-2 focus:ring-[var(--mn-primary)]/40"
      />
      <button
        type="submit"
        aria-label="Send message"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--mn-primary)] text-white shadow-xs cursor-pointer"
      >
        <Send className="h-4 w-4" />
      </button>
    </form>
  );

  return (
    <div className={isConversing ? "flex flex-1 flex-col min-h-0" : "space-y-4"}>
      {/* INITIAL STATE (Before conversation starts) */}
      {!isConversing && (
        <>
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--mn-soft-green)] px-4 py-3 text-xs font-medium text-[var(--mn-dark-text)]">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
              <span className="truncate">{t.voice.micNotice}</span>
            </div>
            {savedChats.length > 0 && (
              <button
                type="button"
                onClick={() => setShowChatsSheet(true)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[var(--mn-primary)] shadow-xs cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>{savedChats.length}</span>
              </button>
            )}
          </div>

          {isConfigured === false && (
            <div className="rounded-2xl bg-[var(--mn-warm-accent-soft)] p-4 text-xs text-[var(--mn-dark-text)]">
              <p className="font-bold">{t.voice.notConfiguredTitle}</p>
              <p className="mt-1 leading-relaxed text-[var(--mn-muted-text)]">
                {t.voice.notConfiguredDesc}
              </p>
            </div>
          )}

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

          {renderTextInputBar()}

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-2xl bg-[var(--mn-danger-soft)] p-3.5 text-xs text-[var(--mn-danger)]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold text-[var(--mn-muted-text)]">
                {t.voice.sampleTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {t.voice.samples.slice(0, 2).map((phrase, idx) => (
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
        </>
      )}

      {/* FULL-SCREEN ACTIVE CHAT MODE */}
      {isConversing && (
        <>
          {/* Compact Top Chat Bar */}
          <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl bg-[var(--mn-surface)] px-3 py-2.5 shadow-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Link
                href="/home"
                aria-label="Back to home"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--mn-background)] text-[var(--mn-dark-text)]"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className={cn(
                    "h-2.5 w-2.5 shrink-0 rounded-full",
                    state === "listening"
                      ? "bg-[#65B741] animate-pulse"
                      : state === "speaking"
                        ? "bg-[var(--mn-warm-accent)] animate-pulse"
                        : "bg-[var(--mn-primary)]"
                  )}
                />
                <span className="truncate text-sm font-bold text-[var(--mn-dark-text)]">
                  {statusLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowChatsSheet(true)}
                className="inline-flex h-9 items-center gap-1 rounded-xl bg-[var(--mn-background)] px-2.5 text-xs font-bold text-[var(--mn-dark-text)] cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>{savedChats.length}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setUploadedPreviewUrl(null);
                  setReceiptMergedNote(null);
                  setReceiptConflicts([]);
                  startNewChat();
                }}
                className="inline-flex h-9 items-center gap-1 rounded-xl bg-[var(--mn-soft-green)] px-2.5 text-xs font-bold text-[var(--mn-primary)] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{locale === "hi" ? "नया" : "New"}</span>
              </button>
            </div>
          </div>

          {/* Live 5-Pill Slot Strip */}
          <div className="mb-2 flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {[
              { key: "crop", emoji: "🌾", label: draft.cropName?.value?.split("(")[0].trim() || (locale === "hi" ? "फसल" : "Crop"), filled: Boolean(draft.cropName?.value) },
              { key: "weight", emoji: "⚖️", label: draft.grossWeight?.value ? `${draft.grossWeight.value} ${draft.weightUnit?.value ?? "q"}` : (locale === "hi" ? "वजन" : "Weight"), filled: Boolean(draft.grossWeight?.value) },
              { key: "rate", emoji: "💰", label: draft.ratePerUnit?.value ? `₹${draft.ratePerUnit.value}` : (locale === "hi" ? "भाव" : "Rate"), filled: Boolean(draft.ratePerUnit?.value) },
              { key: "cuts", emoji: "✂️", label: draft.deductions.length > 0 ? `${draft.deductions.length} ${locale === "hi" ? "कटौती" : "Cuts"}` : (locale === "hi" ? "कटौती" : "Cuts"), filled: draft.deductions.length > 0 },
              { key: "paid", emoji: "💵", label: firstPayment?.amount ? formatINRCompact(firstPayment.amount) : (locale === "hi" ? "मिले" : "Paid"), filled: Boolean(firstPayment?.amount) },
            ].map((slot) => (
              <span
                key={slot.key}
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors",
                  slot.filled
                    ? "bg-[var(--mn-soft-green)] text-[var(--mn-primary)]"
                    : "border border-dashed border-[var(--mn-warm-accent)]/60 bg-[var(--mn-surface)] text-[var(--mn-muted-text)]"
                )}
              >
                {slot.emoji} {slot.filled ? "✓ " : ""}
                {slot.label}
              </span>
            ))}
            {filledCount > 0 && (
              <button
                type="button"
                onClick={() => setShowDetailsTable((v) => !v)}
                className="shrink-0 rounded-full bg-[var(--mn-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--mn-dark-text)] shadow-xs cursor-pointer"
              >
                {locale === "hi" ? "विवरण" : "Details"} {filledCount}/6 {showDetailsTable ? "▴" : "▾"}
              </button>
            )}
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-2 flex items-start gap-2 rounded-2xl bg-[var(--mn-danger-soft)] p-3 text-xs text-[var(--mn-danger)]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Auto-Scrolling Chat Stream with All Cards Embedded Inside */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-0.5 pb-3">
            {transcripts.length === 0 ? (
              <div className="rounded-3xl bg-[var(--mn-surface)] p-5 text-base leading-relaxed text-[var(--mn-muted-text)] shadow-xs">
                <p>{t.voice.transcriptEmpty}</p>
                <p className="mt-2 font-semibold text-[var(--mn-primary)]">
                  {t.voice.promptHint}
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {transcripts.map((entry) => (
                  <li
                    key={entry.id}
                    className={cn(
                      "rounded-3xl px-4 py-3 text-base leading-relaxed",
                      entry.role === "user"
                        ? "ml-6 bg-[var(--mn-soft-green)] font-medium text-[var(--mn-dark-text)]"
                        : "mr-4 bg-[var(--mn-surface)] text-[var(--mn-dark-text)] shadow-xs"
                    )}
                  >
                    <p>{entry.content}</p>
                    {entry.role === "assistant" && (
                      <button
                        type="button"
                        onClick={() => speakText(entry.content)}
                        aria-label="Replay audio"
                        className="mt-2 inline-flex items-center gap-1 rounded-full bg-[var(--mn-background)] px-2.5 py-1 text-xs font-bold text-[var(--mn-primary)] cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>{locale === "hi" ? "सुनें" : "Listen"}</span>
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {interimTranscript && (
              <div className="ml-6 rounded-3xl border border-dashed border-[var(--mn-primary)]/40 bg-[var(--mn-soft-green)]/50 px-4 py-2.5 text-sm italic text-[var(--mn-dark-text)] animate-pulse">
                {locale === "hi" ? "सुन रहा हूँ: " : "Hearing: "}
                {interimTranscript}
              </div>
            )}

            {/* Embedded Agmarknet Market Rate Card */}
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
                    "mr-4 rounded-3xl p-4 text-sm shadow-xs",
                    rateTier
                      ? `${rateTier.bgClass} ${rateTier.textClass}`
                      : "mn-tint-green text-[var(--mn-dark-text)]"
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
                        "rounded-full px-2.5 py-0.5 text-xs font-bold",
                        rateTier
                          ? rateTier.pillClass
                          : "bg-white text-[var(--mn-primary)]"
                      )}
                    >
                      {rateTier
                        ? rateTier.tier === "good"
                          ? "Good"
                          : rateTier.tier === "okayish"
                            ? "Okayish"
                            : "Low"
                        : "Gov Rate"}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold tabular-nums">
                    Modal: {formatINRCompact(mandiRateContext.modalPrice)}/q
                    {mandiRateContext.mspFloor
                      ? ` • MSP: ${formatINRCompact(mandiRateContext.mspFloor)}`
                      : ""}
                  </p>
                </div>
              );
            })()}

            {/* Embedded Unit Conversion Card */}
            {unitConversion && (
              <div className="mr-4 rounded-3xl bg-[var(--mn-soft-green)]/70 p-4 text-sm shadow-xs">
                <p className="text-xs font-bold text-[var(--mn-primary)]">
                  {locale === "hi" ? "माप रूपांतरण" : "Mandi Unit Conversion"}
                </p>
                <p className="mt-1 text-base font-extrabold tabular-nums text-[var(--mn-dark-text)]">
                  {unitConversion.value} {unitConversion.fromUnit} ={" "}
                  {unitConversion.convertedValue} {unitConversion.toUnit}{" "}
                  <span className="text-xs font-semibold text-[var(--mn-muted-text)]">
                    ({unitConversion.kgEquivalent} kg)
                  </span>
                </p>
              </div>
            )}

            {/* Zero-Hallucination Sanity & Plausibility Suggestions */}
            {sanityWarnings.length > 0 && (
              <div className="mn-fade-up mr-4 rounded-3xl border-2 border-[var(--mn-warm-accent)] bg-[var(--mn-warm-accent-soft)] p-4 text-xs space-y-2">
                {sanityWarnings.map((w) => (
                  <div key={w.code} className="space-y-2">
                    <p className="font-bold text-[#6E470C]">{w.message}</p>
                    {w.fixLabel && w.fixTranscript && (
                      <button
                        type="button"
                        onClick={() => simulateUserTranscript(w.fixTranscript!)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--mn-primary)] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        ✓ {w.fixLabel}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Embedded Live Calculation Verdict Card (Decimal-Free INR) */}
            {liveBreakdown && (
              <div className="mn-fade-up mr-4 rounded-3xl bg-[var(--mn-surface)] p-5 text-sm shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[var(--mn-dark-text)]">
                    {locale === "hi" ? "लाइव हिसाब" : "Live Calculation"}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {usingFallbackMic && (
                      <span className="rounded-full bg-[var(--mn-soft-green)] px-2 py-0.5 text-[11px] font-semibold text-[var(--mn-primary)]">
                        Voice Ready
                      </span>
                    )}
                    {weightCutPct > 2 && (
                      <span className="rounded-full bg-[var(--mn-danger-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--mn-danger)]">
                        {weightCutPct}% cut (&gt;2%)
                      </span>
                    )}
                  </div>
                </div>
                {apmcAlerts.length > 0 && (
                  <div className="space-y-1.5">
                    {apmcAlerts.map((alert) => (
                      <div
                        key={alert.code}
                        className="flex items-start gap-2 rounded-2xl bg-[var(--mn-danger-soft)] px-3 py-2 text-xs font-semibold text-[var(--mn-danger)]"
                      >
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{alert.message}</span>
                      </div>
                    ))}
                  </div>
                )}
                {mandiRateContext?.belowMsp && mandiRateContext.mspFloor && (
                  <div className="flex items-start gap-2 rounded-2xl bg-[var(--mn-warm-accent-soft)] px-3 py-2 text-xs font-semibold text-[#6E470C]">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      Below MSP ({formatINRCompact(mandiRateContext.mspFloor)}/q)
                    </span>
                  </div>
                )}
                {liveBreakdown.isNegativeSettlement && liveBreakdown.netSettlementAmount && (
                  <div className="rounded-2xl bg-[var(--mn-danger-soft)] px-3.5 py-2.5 text-xs font-bold text-[var(--mn-danger)]">
                    {locale === "hi"
                      ? `सावधान: कुल खर्च बिक्री से ${formatINRCompact(Math.abs(Number(liveBreakdown.netSettlementAmount)))} ज़्यादा हैं — आपको ${formatINRCompact(Math.abs(Number(liveBreakdown.netSettlementAmount)))} देने पड़ेंगे।`
                      : `Negative Settlement: charges exceed gross by ${formatINRCompact(Math.abs(Number(liveBreakdown.netSettlementAmount)))} — you would owe ${formatINRCompact(Math.abs(Number(liveBreakdown.netSettlementAmount)))}.`}
                  </div>
                )}

                {buyerQuestion && (
                  <div className="rounded-2xl bg-[var(--mn-soft-green)] px-3.5 py-2.5 text-xs font-semibold text-[var(--mn-primary)]">
                    💬 {buyerQuestion}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[var(--mn-background)] p-3 text-center tabular-nums">
                  <div>
                    <p className="text-xs text-[var(--mn-muted-text)]">
                      {locale === "hi" ? "मिलने थे" : "Payable"}
                    </p>
                    <p className="text-base font-extrabold text-[var(--mn-primary)]">
                      {formatINRCompact(liveBreakdown.expectedPayment)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--mn-muted-text)]">
                      {locale === "hi" ? "मिले" : "Paid"}
                    </p>
                    <p className="text-base font-extrabold text-[var(--mn-dark-text)]">
                      {formatINRCompact(liveBreakdown.totalReceived)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--mn-muted-text)]">
                      {locale === "hi" ? "अंतर" : "Diff"}
                    </p>
                    <p className="text-base font-extrabold text-[var(--mn-danger)]">
                      {formatINRCompact(liveBreakdown.difference)}
                    </p>
                  </div>
                </div>

                {/* 0.5-Second Mandi Fairness Meter */}
                <div className="grid grid-cols-3 gap-1.5 pt-1 text-[11px] font-bold text-center">
                  <div
                    className={cn(
                      "rounded-xl px-2 py-1.5",
                      mandiRateContext && (mandiRateContext.rateDeltaVsModal ?? 0) < -50
                        ? "bg-[var(--mn-danger-soft)] text-[var(--mn-danger)]"
                        : "bg-[var(--mn-soft-green)] text-[var(--mn-primary)]"
                    )}
                  >
                    {locale === "hi" ? "बाजार भाव" : "Market"}:{" "}
                    {mandiRateContext && (mandiRateContext.rateDeltaVsModal ?? 0) < -50
                      ? locale === "hi"
                        ? "कम"
                        : "Low"
                      : locale === "hi"
                        ? "सही"
                        : "Fair"}
                  </div>
                  <div
                    className={cn(
                      "rounded-xl px-2 py-1.5",
                      weightCutPct > 2
                        ? "bg-[var(--mn-danger-soft)] text-[var(--mn-danger)]"
                        : "bg-[var(--mn-soft-green)] text-[var(--mn-primary)]"
                    )}
                  >
                    {locale === "hi" ? "कटौती" : "Cut"}: {weightCutPct <= 2 ? "≤2%" : `${weightCutPct}%`}
                  </div>
                  <div
                    className={cn(
                      "rounded-xl px-2 py-1.5",
                      mandiRateContext?.belowMsp
                        ? "bg-[var(--mn-danger-soft)] text-[var(--mn-danger)]"
                        : "bg-[var(--mn-soft-green)] text-[var(--mn-primary)]"
                    )}
                  >
                    MSP: {mandiRateContext?.belowMsp ? (locale === "hi" ? "कम" : "Below") : "OK"}
                  </div>
                </div>
              </div>
            )}

            {/* Voice vs. Parchi Cross-Examination Conflict Resolver */}
            {receiptConflicts.length > 0 && (
              <div className="mr-4 rounded-3xl border-2 border-[var(--mn-warm-accent)] bg-[var(--mn-warm-accent-soft)] p-4 text-xs space-y-2.5">
                <p className="font-extrabold text-[#6E470C]">
                  {locale === "hi"
                    ? "पर्ची बनाम आपकी बात — अंतर मिला"
                    : "Voice vs. Parchi Mismatch Found"}
                </p>
                {receiptConflicts.map((c) => (
                  <div key={c.field} className="rounded-2xl bg-white/90 p-3 space-y-2">
                    <p className="font-bold text-[var(--mn-dark-text)]">
                      {c.label}: {locale === "hi" ? "बोला" : "Spoken"}{" "}
                      <span className="text-[var(--mn-primary)]">{c.farmerValue}</span> vs{" "}
                      {locale === "hi" ? "पर्ची" : "Parchi"}{" "}
                      <span className="text-[var(--mn-danger)]">{c.receiptValue}</span>
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setReceiptConflicts((prev) =>
                            prev.filter((item) => item.field !== c.field)
                          )
                        }
                        className="flex-1 rounded-xl bg-[var(--mn-soft-green)] px-2.5 py-1.5 font-bold text-[var(--mn-primary)] cursor-pointer"
                      >
                        {locale === "hi" ? "बोला हुआ रखें" : "Keep Spoken"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            c.receiptValue &&
                            (c.field === "cropName" ||
                              c.field === "grossWeight" ||
                              c.field === "ratePerUnit")
                          ) {
                            dispatchEvent({
                              type: "SALE_FIELD_UPDATED",
                              field: c.field,
                              value: c.receiptValue,
                              source: "manual",
                              timestamp: new Date().toISOString(),
                            });
                          }
                          setReceiptConflicts((prev) =>
                            prev.filter((item) => item.field !== c.field)
                          );
                        }}
                        className="flex-1 rounded-xl bg-[var(--mn-primary)] px-2.5 py-1.5 font-bold text-white cursor-pointer"
                      >
                        {locale === "hi" ? "पर्ची मानें" : "Use Parchi"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Embedded Uploaded Parchi Preview Thumbnail */}
            {uploadedPreviewUrl && (
              <div className="ml-6 flex items-center gap-3 rounded-3xl bg-[var(--mn-surface)] p-3 shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={uploadedPreviewUrl}
                  alt="Uploaded mandi parchi"
                  className="h-14 w-14 rounded-2xl object-cover"
                />
                <div className="min-w-0 text-xs">
                  <p className="font-bold text-[var(--mn-dark-text)]">
                    {uploadingReceipt
                      ? locale === "hi"
                        ? "पर्ची पढ़ रहा है..."
                        : "Reading parchi..."
                      : receiptMergedNote ?? "Parchi Uploaded"}
                  </p>
                </div>
              </div>
            )}

            {/* Blurry / Offline Parchi Quick-Fix Fallback Card */}
            {showParchiQuickFix && (
              <div className="mr-4 rounded-3xl border border-[var(--mn-warm-accent)] bg-[var(--mn-surface)] p-4 text-xs space-y-2.5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[var(--mn-dark-text)]">
                    {locale === "hi" ? "पर्ची के 3 मुख्य नंबर भरें" : "Quick Parchi Fix (Offline / Blurry)"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowParchiQuickFix(false)}
                    className="text-[var(--mn-muted-text)] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    inputMode="decimal"
                    placeholder={locale === "hi" ? "वजन (q)" : "Weight (q)"}
                    value={quickWeight}
                    onChange={(e) => setQuickWeight(e.target.value)}
                    className="min-h-10 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-2.5 text-xs font-semibold"
                  />
                  <input
                    type="number"
                    inputMode="decimal"
                    placeholder={locale === "hi" ? "भाव (₹)" : "Rate (₹)"}
                    value={quickRate}
                    onChange={(e) => setQuickRate(e.target.value)}
                    className="min-h-10 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-2.5 text-xs font-semibold"
                  />
                  <input
                    type="number"
                    inputMode="decimal"
                    placeholder={locale === "hi" ? "मिले (₹)" : "Paid (₹)"}
                    value={quickPaid}
                    onChange={(e) => setQuickPaid(e.target.value)}
                    className="min-h-10 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-2.5 text-xs font-semibold"
                  />
                </div>
                <Button
                  type="button"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    const phrase = `${quickWeight || "0"} quintal at ${quickRate || "0"} received ${quickPaid || "0"}`;
                    setShowParchiQuickFix(false);
                    simulateUserTranscript(phrase);
                  }}
                >
                  {locale === "hi" ? "हिसाब जोड़ें" : "Apply Parchi Figures"}
                </Button>
              </div>
            )}

            {/* Embedded Captured Details Card (expandable via Details toggle) */}
            {filledCount > 0 && showDetailsTable && (
              <Card className="mn-fade-up">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-bold text-[var(--mn-primary)]">
                    {t.voice.capturedTitle}
                  </CardTitle>
                  <span className="rounded-full bg-[var(--mn-soft-green)] px-2.5 py-0.5 text-xs font-bold text-[var(--mn-primary)]">
                    {filledCount} / 6
                  </span>
                </CardHeader>
                <CardContent className="space-y-1.5">
                  <div className="divide-y divide-black/[0.05]">
                    {checklist.map((row) => (
                      <div
                        key={row.label}
                        className="flex min-h-9 items-center justify-between gap-2 py-1 text-xs"
                      >
                        <span className="text-[var(--mn-muted-text)]">{row.label}</span>
                        {renderTextInputBar()}

            <div className="flex items-center gap-2">
                          <span className="font-semibold tabular-nums text-[var(--mn-dark-text)]">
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
                </CardContent>
              </Card>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* FIXED BOTTOM VOICE ACTION DOCK */}
          <div className="mt-auto space-y-2 border-t border-black/[0.05] bg-[var(--mn-background)] pt-2.5 pb-1">
            {quickChips.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {quickChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => simulateUserTranscript(chip)}
                    className="rounded-full bg-[var(--mn-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--mn-primary)] shadow-xs cursor-pointer hover:bg-[var(--mn-soft-green)]"
                  >
                    + {chip}
                  </button>
                ))}
              </div>
            )}

            {renderTextInputBar()}

            <div className="flex items-center gap-2">
              {/* Always-Accessible Camera / Upload Parchi Button */}
              <label
                className={cn(
                  "inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold shadow-xs cursor-pointer",
                  shouldPromptReceiptPhoto
                    ? "bg-[var(--mn-warm-accent)] text-[var(--mn-dark-text)] ring-2 ring-[var(--mn-warm-accent)]/50 animate-pulse"
                    : "bg-[var(--mn-surface)] text-[var(--mn-primary)]"
                )}
              >
                <Camera className="h-4 w-4" />
                <span>{uploadingReceipt ? "..." : locale === "hi" ? "पर्ची" : "Parchi"}</span>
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

              {/* Mic Mute / Start-Stop */}
              {state === "disconnected" ? (
                <button
                  type="button"
                  onClick={() => void startSession()}
                  className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-[var(--mn-soft-green)] px-3.5 text-xs font-bold text-[var(--mn-primary)] cursor-pointer"
                >
                  <Mic className="h-4 w-4" />
                  <span>{locale === "hi" ? "बोलें" : "Mic"}</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? t.voice.actions.unmute : t.voice.actions.mute}
                    className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--mn-surface)] text-[var(--mn-dark-text)] shadow-xs cursor-pointer"
                  >
                    {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-[var(--mn-primary)]" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => void stopSession()}
                    aria-label={t.voice.actions.stop}
                    className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--mn-danger-soft)] text-[var(--mn-danger)] cursor-pointer"
                  >
                    <Square className="h-4 w-4" />
                  </button>
                </>
              )}

              {/* Primary Save / Reconcile CTA */}
              {filledCount > 0 ? (
                <Button
                  type="button"
                  size="default"
                  disabled={calculating}
                  onClick={() => {
                    confirmAllCaptured();
                    void handleCalculateAndSave();
                  }}
                  className="min-h-12 flex-1 rounded-2xl"
                >
                  <Calculator className="h-4 w-4" />
                  <span className="truncate">
                    {calculating ? "..." : t.voice.actions.calcAndSave}
                  </span>
                </Button>
              ) : (
                <Link
                  href="/review"
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[var(--mn-surface)] px-3 text-xs font-bold text-[var(--mn-dark-text)] shadow-xs"
                >
                  <span>{t.voice.actions.reviewDraft}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        </>
      )}

      {/* PAST CHATS DRAWER / SHEET */}
      {showChatsSheet && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Saved voice chats"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-[1px]"
          onClick={() => setShowChatsSheet(false)}
        >
          <div
            className="w-full max-w-[412px] rounded-t-3xl bg-[var(--mn-surface)] p-5 pb-7 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[var(--mn-dark-text)]">
                {locale === "hi" ? "पुरानी बातचीत" : "Saved Conversations"}
              </h3>
              <button
                type="button"
                onClick={() => setShowChatsSheet(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--mn-background)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {savedChats.length === 0 ? (
              <p className="py-4 text-center text-sm text-[var(--mn-muted-text)]">
                {locale === "hi" ? "अभी कोई पुरानी बातचीत नहीं है।" : "No saved chats yet."}
              </p>
            ) : (
              <ul className="max-h-72 space-y-2 overflow-y-auto">
                {savedChats.map((c) => (
                  <li key={c.id} className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        loadChat(c.id);
                        setShowChatsSheet(false);
                      }}
                      className={cn(
                        "flex min-w-0 flex-1 items-center justify-between gap-2 rounded-2xl p-3.5 text-left cursor-pointer",
                        c.id === activeChatId
                          ? "bg-[var(--mn-soft-green)] font-bold text-[var(--mn-primary)]"
                          : "bg-[var(--mn-background)] text-[var(--mn-dark-text)]"
                      )}
                    >
                      <span className="truncate text-sm">{c.title}</span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {c.outcomeLabel && (
                          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-[var(--mn-primary)]">
                            {c.outcomeLabel}
                          </span>
                        )}
                        <span className="text-[11px] text-[var(--mn-muted-text)]">
                          {c.transcripts.length}
                        </span>
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label="Delete saved chat"
                      onClick={() => deleteChat(c.id)}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--mn-background)] text-[var(--mn-danger)]/80 hover:bg-[var(--mn-danger-soft)] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
