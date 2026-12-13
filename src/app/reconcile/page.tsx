"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Share2,
  Info,
  BookmarkCheck,
  Volume2,
  VolumeX,
  Maximize2,
  MessageCircle,
  PhoneCall,
  X,
} from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { LottiePlayer } from "@/components/ui/lottie-player";
import { StepProgress } from "@/components/layout/step-progress";
import { PaperReceiptCard } from "@/components/receipts/paper-receipt-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTransactionDraft } from "@/transactions/transaction-provider";
import { useLocale } from "@/lib/i18n/locale-provider";
import { speakWithSarvamFallback, stopTtsPlayback } from "@/lib/i18n/tts-client";
import { getRatesCopy } from "@/lib/rates/rates-i18n";
import {
  findMandiById,
  getDefaultMandiForLocale,
  getRateHealthTier,
  matchBenchmarkRateForCrop,
} from "@/lib/rates/mandi-rates";
import { useSelectedMandiId } from "@/lib/rates/selected-mandi";
import { saveLocalSale } from "@/db/local-history";
import { cn } from "@/lib/cn";

export default function ReconcileResultsPage() {
  const { t, locale } = useLocale();
  const rCopy = getRatesCopy(locale);
  const { reconciliation, draft, dispatchEvent } = useTransactionDraft();
  const fallbackMandi = getDefaultMandiForLocale(locale);
  const [selectedMandiId] = useSelectedMandiId(fallbackMandi.id);
  const activeMandi = findMandiById(selectedMandiId) ?? fallbackMandi;
  const [saved, setSaved] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [showCounterCard, setShowCounterCard] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("proof") === "1" && reconciliation) {
        const tId = window.setTimeout(() => setShowCounterCard(true), 0);
        return () => window.clearTimeout(tId);
      }
    }
  }, [reconciliation]);

  useEffect(() => {
    return () => {
      stopTtsPlayback();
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
    if (speaking) {
      stopTtsPlayback();
      setSpeaking(false);
      return;
    }

    const diffNum = Math.abs(Number(reconciliation.difference));
    const templates: Record<string, string> = {
      hi: `${outcomeMeta.title}. ${t.reconcile.expectedPayment} ${reconciliation.expectedPayment} रुपये. ${t.reconcile.totalReceived} ${reconciliation.totalReceived} रुपये. अंतर ${diffNum} रुपये.`,
      mr: `${outcomeMeta.title}. ${t.reconcile.expectedPayment} ${reconciliation.expectedPayment} रुपये. ${t.reconcile.totalReceived} ${reconciliation.totalReceived} रुपये. फरक ${diffNum} रुपये.`,
      kn: `${outcomeMeta.title}. ಒಟ್ಟು ಬರಬೇಕಾದ ಹಣ ${reconciliation.expectedPayment} ರೂಪಾಯಿ. ಸಿಕ್ಕ ಹಣ ${reconciliation.totalReceived} ರೂಪಾಯಿ. ವ್ಯತ್ಯಾಸ ${diffNum} ರೂಪಾಯಿ.`,
      ta: `${outcomeMeta.title}. வர வேண்டியது ${reconciliation.expectedPayment} ரூபாய். பெற்றது ${reconciliation.totalReceived} ரூபாய். வித்தியாசம் ${diffNum} ரூபாய்.`,
      ml: `${outcomeMeta.title}. കിട്ടേണ്ടത് ${reconciliation.expectedPayment} രൂപ. ലഭിച്ചത് ${reconciliation.totalReceived} രൂപ. വ്യത്യാസം ${diffNum} രൂപ.`,
      bn: `${outcomeMeta.title}. প্রাপ্য ${reconciliation.expectedPayment} টাকা. পেয়েছেন ${reconciliation.totalReceived} টাকা. পার্থক্য ${diffNum} টাকা.`,
      en: `${outcomeMeta.title}. Expected payment is ${reconciliation.expectedPayment} rupees. Total received is ${reconciliation.totalReceived} rupees. Difference is ${diffNum} rupees.`,
    };
    const speechText = templates[locale] ?? templates.en;

    void speakWithSarvamFallback({
      text: speechText,
      locale,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
  };

  const handleSaveLocal = () => {
    const saleId = draft.savedSaleId ?? `sale_${draft.id}`;
    const cropName = draft.cropName?.value ?? "Crop Sale";
    saveLocalSale({
      id: saleId,
      cropName,
      createdAt: new Date().toISOString(),
      weightLabel: draft.grossWeight?.value
        ? `${draft.grossWeight.value} ${draft.weightUnit?.value ?? "quintal"}`
        : undefined,
      rateLabel: draft.ratePerUnit?.value
        ? `₹${draft.ratePerUnit.value}/${draft.rateUnit?.value ?? "quintal"}`
        : undefined,
      receiptSource: "manual",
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

        {/* Outcome Summary Banner + Spoken Readout */}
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
          <div className="flex items-center gap-3">
            <LottiePlayer
              src={isGood ? "/lotties/mascot-success.json" : "/lotties/mascot-retry.json"}
              className="h-12 w-12 shrink-0 rounded-2xl"
            />
            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-bold text-[var(--mn-dark-text)]">
                {outcomeMeta.title}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[var(--mn-dark-text)]">
                {outcomeMeta.summary}
              </p>
            </div>
          </div>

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

        {/* Mandi Rate & Weight-Cut Fairness Check (Shown Prominent Above Receipt) */}
        {(() => {
          const crop = draft.cropName?.value ?? "";
          const bench = crop
            ? matchBenchmarkRateForCrop(crop, activeMandi.id)
            : undefined;
          const userRate = Number(draft.ratePerUnit?.value ?? 0);
          const grossAmt = Number(reconciliation.grossAmount);
          const qtyCutAmt = Number(reconciliation.quantityDeductionAmount);
          const cutPct = grossAmt > 0 ? (qtyCutAmt / grossAmt) * 100 : 0;
          const showCutWarn = cutPct > 2;
          const showRateCard = Boolean(bench && userRate > 0);
          if (!showCutWarn && !showRateCard) return null;

          const rateHealth = bench
            ? getRateHealthTier(userRate, bench.modalPrice, bench.mspFloor)
            : null;
          return (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">
                  {rCopy.rateFairnessTitle}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                {showRateCard && bench && rateHealth && (
                  <div
                    className={cn(
                      "rounded-2xl p-3.5 font-medium",
                      rateHealth.bgClass,
                      rateHealth.textClass
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold">
                        {rateHealth.tier === "good"
                          ? rCopy.aboveMandiGood
                          : rCopy.belowMandiWarn}
                      </p>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                          rateHealth.pillClass
                        )}
                      >
                        {rateHealth.tier === "good"
                          ? locale === "hi"
                            ? "अच्छा"
                            : "Good"
                          : rateHealth.tier === "okayish"
                            ? locale === "hi"
                              ? "ठीक-ठाक"
                              : "Okayish"
                            : locale === "hi"
                              ? "कम"
                              : "Low"}
                      </span>
                    </div>
                    <p className="mt-1 tabular-nums">
                      ₹{userRate.toLocaleString("en-IN")} vs {activeMandi.name}{" "}
                      (₹{bench.modalPrice.toLocaleString("en-IN")}/{bench.unit})
                    </p>
                  </div>
                )}
                {showCutWarn && (
                  <div className="flex items-start gap-2 rounded-xl bg-[var(--mn-danger-soft)] p-3 font-medium text-[var(--mn-danger)]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      {rCopy.weightCutWarn} ({cutPct.toFixed(1)}%)
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })()}

        {/* Authentic Paper-Style Mandi Receipt */}
        <PaperReceiptCard
          receiptId={draft.savedSaleId ?? draft.id}
          cropName={draft.cropName?.value ?? "Crop Sale"}
          createdAt={draft.updatedAt || new Date().toISOString()}
          weightLabel={
            draft.grossWeight?.value
              ? `${draft.grossWeight.value} ${draft.weightUnit?.value ?? "quintal"}`
              : undefined
          }
          rateLabel={
            draft.ratePerUnit?.value
              ? `₹${draft.ratePerUnit.value}/${draft.rateUnit?.value ?? "quintal"}`
              : undefined
          }
          breakdown={reconciliation}
        />

        {/* Calm, Non-Accusatory Guidance for Unexplained Shortfall */}
        {reconciliation.outcome === "UNEXPLAINED_SHORTFALL" && (
          <Card className="border-[var(--mn-border)]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">
                {t.reconcile.reasonsTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs leading-relaxed text-[var(--mn-muted-text)]">
              <ul className="list-disc pl-4 space-y-1">
                <li>{t.reconcile.reason1}</li>
                <li>{t.reconcile.reason2}</li>
              </ul>
              <div className="flex items-start justify-between gap-2 rounded-xl bg-[var(--mn-soft-green)] p-3 text-sm text-[var(--mn-dark-text)]">
                <div>
                  {t.reconcile.askBuyerPrefix}{" "}
                  <b>
                    “₹{reconciliation.difference} {t.reconcile.askBuyerSuffix}”
                  </b>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void speakWithSarvamFallback({
                      text: `₹${reconciliation.difference} ${t.reconcile.askBuyerSuffix}`,
                      locale,
                    })
                  }
                  aria-label="Play buyer question"
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[var(--mn-primary)] shadow-xs cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>{locale === "hi" ? "सुनें" : "Listen"}</span>
                </button>
              </div>
              <p className="text-[11px]">{t.reconcile.neutralNote}</p>
            </CardContent>
          </Card>
        )}

        {/* Counter Proof & WhatsApp Quick Actions */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setShowCounterCard(true)}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border-2 border-[var(--mn-primary)] bg-[var(--mn-surface)] px-3 py-2 text-xs font-bold text-[var(--mn-primary)] cursor-pointer hover:bg-[var(--mn-soft-green)]/40"
          >
            <Maximize2 className="h-4 w-4 shrink-0" />
            <span>{rCopy.showBuyer}</span>
          </button>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(
              `Mandi Nyay Hisaab (${draft.cropName?.value ?? "Crop"})\n${rCopy.counterNetDue}: ₹${reconciliation.expectedPayment}\n${rCopy.counterPaid}: ₹${reconciliation.totalReceived}\n${rCopy.counterBalance}: ₹${reconciliation.difference}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2 text-xs font-bold text-white shadow-xs hover:brightness-95"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span>{rCopy.whatsappShare}</span>
          </a>
        </div>

        {/* Partial Payment Follow-up Action */}
        {reconciliation.outcome === "PARTIALLY_PAID" && (
          <Link
            href="/review"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-[var(--mn-primary)] bg-[var(--mn-surface)] px-4 py-2 text-xs font-bold text-[var(--mn-primary)]"
          >
            <span>{t.reconcile.addRemainingBtn}</span>
          </Link>
        )}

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

        {/* Actions */}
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

      {/* Full-Screen High-Contrast Counter Proof Modal */}
      {showCounterCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={rCopy.counterCardHeader}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#142B20] p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-white/80">
              {rCopy.counterCardHeader}
            </p>
            <button
              type="button"
              onClick={() => setShowCounterCard(false)}
              aria-label={rCopy.closeCounterCard}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mx-auto w-full max-w-md space-y-5">
            <div className="rounded-3xl bg-white p-6 text-[var(--mn-dark-text)] shadow-2xl space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--mn-muted-text)]">
                  {draft.cropName?.value ?? "Crop Sale"}
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--mn-dark-text)]">
                  {draft.grossWeight?.value ?? ""} {draft.weightUnit?.value ?? "quintal"} • ₹
                  {draft.ratePerUnit?.value ?? ""}/{draft.rateUnit?.value ?? "quintal"}
                </p>
              </div>

              <div className="space-y-4 border-t border-dashed border-[var(--mn-border)] pt-4">
                <div>
                  <p className="text-xs font-semibold text-[var(--mn-muted-text)]">
                    {rCopy.counterNetDue}
                  </p>
                  <p className="text-3xl font-extrabold tabular-nums text-[var(--mn-primary)]">
                    ₹{reconciliation.expectedPayment}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[var(--mn-muted-text)]">
                    {rCopy.counterPaid}
                  </p>
                  <p className="text-3xl font-extrabold tabular-nums text-[var(--mn-dark-text)]">
                    ₹{reconciliation.totalReceived}
                  </p>
                </div>

                <div className="rounded-2xl bg-[var(--mn-warm-accent-soft)] p-4">
                  <p className="text-xs font-bold text-[#6E470C]">
                    {rCopy.counterBalance}
                  </p>
                  <p className="text-4xl font-black tabular-nums text-[var(--mn-danger)]">
                    ₹{reconciliation.difference}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mx-auto w-full max-w-md space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleSpeak}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[var(--mn-warm-accent)] px-4 py-3 text-xs font-extrabold text-[var(--mn-dark-text)] shadow-md cursor-pointer"
              >
                {speaking ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
                <span>
                  {speaking
                    ? locale === "hi"
                      ? "रोकें"
                      : "Stop"
                    : locale === "hi"
                      ? "व्यापारी को सुनाएं"
                      : "Speak to Buyer"}
                </span>
              </button>
              <a
                href="tel:18002700224"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white/15 px-4 py-3 text-xs font-bold text-white"
              >
                <PhoneCall className="h-4 w-4" />
                <span>{locale === "hi" ? "eNAM हेल्पलाइन" : "Mandi Helpline"}</span>
              </a>
            </div>
            <button
              type="button"
              onClick={() => setShowCounterCard(false)}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-white px-6 py-3 text-sm font-bold text-[#142B20] cursor-pointer"
            >
              {rCopy.closeCounterCard}
            </button>
          </div>
        </div>
      )}
    </MobileShell>
  );
}
