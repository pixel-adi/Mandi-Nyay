"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Camera,
  Share2,
  Info,
  BookmarkCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { StepProgress } from "@/components/layout/step-progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTransactionDraft } from "@/transactions/transaction-provider";
import { useLocale } from "@/lib/i18n/locale-provider";
import { saveLocalSale } from "@/db/local-history";
import { cn } from "@/lib/cn";

function formatINR(value: string): string {
  const num = Number(value);
  if (Number.isNaN(num)) return `₹${value}`;
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function ReconcileResultsPage() {
  const { t, locale } = useLocale();
  const { reconciliation, draft, dispatchEvent } = useTransactionDraft();
  const [saved, setSaved] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!reconciliation) {
    return (
      <MobileShell title={t.reconcile.title}>
        <div className="space-y-5">
          <StepProgress current={3} />
          <Card>
            <CardHeader>
              <CardTitle>{t.reconcile.noDataTitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs text-[var(--mn-muted-text)]">
              <p>{t.reconcile.noDataDesc}</p>
              <Link
                href="/review"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--mn-primary)] px-4 py-2.5 text-xs font-semibold text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{t.reconcile.goToReview}</span>
              </Link>
            </CardContent>
          </Card>
        </div>
      </MobileShell>
    );
  }

  const outcomeMeta = t.reconcile.outcomes[reconciliation.outcome];
  const isGood =
    reconciliation.outcome === "MATCHED" ||
    reconciliation.outcome === "HIGHER_PAYMENT";
  const isWarn =
    reconciliation.outcome === "PARTIALLY_PAID" ||
    reconciliation.outcome === "MISSING_INFORMATION";

  const handleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const diffNum = Math.abs(Number(reconciliation.difference));
    const speechText =
      locale === "hi"
        ? `${outcomeMeta.title}. ${t.reconcile.expectedPayment} ${reconciliation.expectedPayment} रुपये. ${t.reconcile.totalReceived} ${reconciliation.totalReceived} रुपये. अंतर ${diffNum} रुपये.`
        : locale === "mr"
          ? `${outcomeMeta.title}. ${t.reconcile.expectedPayment} ${reconciliation.expectedPayment} रुपये. ${t.reconcile.totalReceived} ${reconciliation.totalReceived} रुपये. फरक ${diffNum} रुपये.`
          : `${outcomeMeta.title}. Expected payment is ${reconciliation.expectedPayment} rupees. Total received is ${reconciliation.totalReceived} rupees. Difference is ${diffNum} rupees.`;

    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang =
      locale === "hi" ? "hi-IN" : locale === "mr" ? "mr-IN" : "en-IN";
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleSaveLocal = () => {
    const saleId = draft.savedSaleId ?? `sale_${draft.id}`;
    const cropName = draft.cropName?.value ?? "Crop Sale";
    saveLocalSale({
      id: saleId,
      cropName,
      createdAt: new Date().toISOString(),
      breakdown: reconciliation,
      source: "local-trial",
    });
    window.dispatchEvent(new Event("mandi-nyay-history-change"));
    dispatchEvent({
      type: "SALE_SAVED",
      saleId,
      timestamp: new Date().toISOString(),
    });
    setSaved(true);
  };

  return (
    <MobileShell title={t.reconcile.title}>
      <div className="space-y-5">
        <StepProgress current={3} />

        {/* Outcome Banner */}
        <div
          className={cn(
            "rounded-3xl border p-5 space-y-3",
            isGood
              ? "border-[var(--mn-primary)]/30 bg-[var(--mn-soft-green)]"
              : isWarn
                ? "border-[var(--mn-warm-accent)] bg-[var(--mn-warm-accent-soft)]"
                : "border-[var(--mn-danger)]/40 bg-[var(--mn-danger-soft)]"
          )}
        >
          <div className="flex items-start gap-3">
            {isGood ? (
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[var(--mn-primary)]" />
            ) : (
              <AlertTriangle
                className={cn(
                  "mt-0.5 h-6 w-6 shrink-0",
                  !isWarn ? "text-[var(--mn-danger)]" : "text-[var(--mn-dark-text)]"
                )}
              />
            )}
            <div>
              <p className="text-xs font-semibold text-[var(--mn-muted-text)]">
                {draft.cropName?.value ?? "Crop Sale"}
              </p>
              <h1 className="text-xl font-bold text-[var(--mn-dark-text)]">
                {outcomeMeta.title}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[var(--mn-dark-text)]">
                {outcomeMeta.summary}
              </p>
            </div>
          </div>

          {/* Spoken Audio Readout Button */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleSpeak}
            className="w-full bg-[var(--mn-surface)]"
          >
            {speaking ? (
              <>
                <VolumeX className="h-4 w-4 text-[var(--mn-danger)]" />
                <span>{t.reconcile.stopListenBtn}</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 text-[var(--mn-primary)]" />
                <span>{t.reconcile.listenBtn}</span>
              </>
            )}
          </Button>
        </div>

        {/* Breakdown Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{t.reconcile.breakdownTitle}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--mn-muted-text)]">
                {t.reconcile.grossAmount}
              </span>
              <span className="font-semibold">
                {formatINR(reconciliation.grossAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--mn-muted-text)]">
                {t.reconcile.quantityDeduction}
              </span>
              <span className="font-medium text-[var(--mn-danger)]">
                - {formatINR(reconciliation.quantityDeductionAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--mn-muted-text)]">
                {t.reconcile.monetaryDeduction}
              </span>
              <span className="font-medium text-[var(--mn-danger)]">
                - {formatINR(reconciliation.monetaryDeductionAmount)}
              </span>
            </div>
            <div className="border-t border-[var(--mn-border)] pt-2.5 flex justify-between text-base font-bold">
              <span>{t.reconcile.expectedPayment}</span>
              <span className="text-[var(--mn-primary)]">
                {formatINR(reconciliation.expectedPayment)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--mn-muted-text)]">
                {t.reconcile.totalReceived}
              </span>
              <span className="font-semibold">
                {formatINR(reconciliation.totalReceived)}
              </span>
            </div>
            {Number(reconciliation.pendingPromisedAmount) > 0 && (
              <div className="flex justify-between">
                <span className="text-[var(--mn-muted-text)]">
                  {t.reconcile.pendingPromised}
                </span>
                <span className="font-semibold text-[var(--mn-dark-text)]">
                  {formatINR(reconciliation.pendingPromisedAmount)}
                </span>
              </div>
            )}
            <div className="border-t border-[var(--mn-border)] pt-2.5 flex justify-between text-base font-bold">
              <span>
                {Number(reconciliation.difference) >= 0
                  ? t.reconcile.shortfallLabel
                  : t.reconcile.extraLabel}
              </span>
              <span
                className={
                  Number(reconciliation.difference) > 0
                    ? "text-[var(--mn-danger)]"
                    : "text-[var(--mn-primary)]"
                }
              >
                {formatINR(
                  String(Math.abs(Number(reconciliation.difference)))
                )}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Warnings */}
        {reconciliation.warnings.length > 0 && (
          <div className="space-y-1.5 rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-3.5 text-xs text-[var(--mn-muted-text)]">
            {reconciliation.warnings.map((w, i) => (
              <div key={i} className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--mn-primary)]" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}

        {/* Next Actions */}
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/review"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] px-3 py-2 text-xs font-semibold text-[var(--mn-dark-text)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t.reconcile.editBtn}</span>
          </Link>
          <Link
            href="/receipt"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--mn-soft-green)] px-3 py-2 text-xs font-semibold text-[var(--mn-primary)]"
          >
            <Camera className="h-4 w-4" />
            <span>{t.reconcile.checkReceiptBtn}</span>
          </Link>
        </div>

        <Button
          type="button"
          variant="accent"
          size="lg"
          onClick={handleSaveLocal}
          className="w-full"
        >
          <BookmarkCheck className="h-5 w-5" />
          <span>
            {saved ? t.reconcile.savedHistoryBtn : t.reconcile.saveHistoryBtn}
          </span>
        </Button>

        <Link
          href="/share"
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--mn-primary)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--mn-primary-hover)]"
        >
          <Share2 className="h-4 w-4" />
          <span>{t.reconcile.shareBtn}</span>
        </Link>
      </div>
    </MobileShell>
  );
}
