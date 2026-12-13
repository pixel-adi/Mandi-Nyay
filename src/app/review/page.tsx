"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Calculator,
  Mic,
  Plus,
  Sparkles,
  Trash2,
  AlertCircle,
  Volume2,
  VolumeX,
} from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { StepProgress } from "@/components/layout/step-progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTransactionDraft } from "@/transactions/transaction-provider";
import { useLocale } from "@/lib/i18n/locale-provider";
import { speakWithSarvamFallback, stopTtsPlayback } from "@/lib/i18n/tts-client";
import { reconcileSale } from "@/finance/engine";
import type { DeductionInput, PaymentInput, WeightUnit } from "@/finance/types";

const CROP_CHIPS = [
  "Wheat (गेहूँ)",
  "Soybean (सोयाबीन)",
  "Cotton (कपास)",
  "Onion (प्याज)",
  "Chana (चना)",
];

function getPresetDefaults(preset: string | null) {
  if (preset === "soybean-partial") {
    return {
      cropName: "Soybean (सोयाबीन)",
      grossWeight: "15",
      netWeight: "",
      weightUnit: "quintal" as WeightUnit,
      ratePerUnit: "4200",
      rateUnit: "quintal" as WeightUnit,
      deductions: [] as DeductionInput[],
      payments: [
        { id: "p_adv", amount: "15000", mode: "advance", isPendingPromise: false },
        { id: "p_cash", amount: "30000", mode: "cash", isPendingPromise: false },
        { id: "p_due", amount: "18000", mode: "bank", isPendingPromise: true },
      ] as PaymentInput[],
    };
  }
  if (preset === "onion-netweight") {
    return {
      cropName: "Onion (प्याज)",
      grossWeight: "12",
      netWeight: "11.5",
      weightUnit: "quintal" as WeightUnit,
      ratePerUnit: "1800",
      rateUnit: "quintal" as WeightUnit,
      deductions: [
        {
          id: "d_kadta",
          label: "Kadta (already in net wt)",
          kind: "quantity",
          amountOrQty: "50",
          unit: "kg",
        },
        {
          id: "d_hamali",
          label: "Hamali / Labour",
          kind: "labour",
          amountOrQty: "700",
        },
      ] as DeductionInput[],
      payments: [
        { id: "p_upi", amount: "20000", mode: "upi", isPendingPromise: false },
      ] as PaymentInput[],
    };
  }
  if (preset === "paithan-onion") {
    return {
      cropName: "Onion (प्याज) [Historical Case: Paithan]",
      grossWeight: "1262",
      netWeight: "",
      weightUnit: "kg" as WeightUnit,
      ratePerUnit: "1",
      rateUnit: "kg" as WeightUnit,
      deductions: [
        {
          id: "hist_paithan_charges",
          label: "Transport, weighing & handling (Historical)",
          kind: "other",
          amountOrQty: "1263",
        },
      ] as DeductionInput[],
      payments: [
        { id: "hist_paithan_pay", amount: "0", mode: "cash", isPendingPromise: false },
      ] as PaymentInput[],
    };
  }
  if (preset === "tarsem-paddy") {
    return {
      cropName: "Paddy (धान) [Historical Case: Punjab]",
      grossWeight: "100",
      netWeight: "92",
      weightUnit: "quintal" as WeightUnit,
      ratePerUnit: "2000",
      rateUnit: "quintal" as WeightUnit,
      deductions: [] as DeductionInput[],
      payments: [
        { id: "hist_tarsem_pay", amount: "184000", mode: "bank", isPendingPromise: false },
      ] as PaymentInput[],
    };
  }
  if (preset === "wheat-shortfall") {
    return {
      cropName: "Wheat (गेहूँ)",
      grossWeight: "25",
      netWeight: "",
      weightUnit: "quintal" as WeightUnit,
      ratePerUnit: "2400",
      rateUnit: "quintal" as WeightUnit,
      deductions: [
        {
          id: "demo_qty_1",
          label: "Kadta / Moisture (100 kg)",
          kind: "quantity",
          amountOrQty: "100",
          unit: "kg",
        },
        {
          id: "demo_tr_1",
          label: "Transport / भाड़ा",
          kind: "transport",
          amountOrQty: "2000",
        },
      ] as DeductionInput[],
      payments: [
        { id: "demo_pay_1", amount: "53000", mode: "cash", isPendingPromise: false },
      ] as PaymentInput[],
    };
  }
  return null;
}

function ReviewTransactionForm({
  preset,
  initialCrop,
  initialRate,
}: {
  preset: string | null;
  initialCrop: string | null;
  initialRate: string | null;
}) {
  const router = useRouter();
  const { t, locale } = useLocale();
  const { draft, dispatchEvents, setReconciliation } =
    useTransactionDraft();
  const initial = getPresetDefaults(preset);
  const [speaking, setSpeaking] = useState(false);

  const [cropName, setCropName] = useState(
    initialCrop ?? initial?.cropName ?? draft.cropName?.value ?? ""
  );
  const [grossWeight, setGrossWeight] = useState(
    initial?.grossWeight ?? draft.grossWeight?.value ?? ""
  );
  const [netWeight, setNetWeight] = useState(initial?.netWeight ?? "");
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(
    initial?.weightUnit ?? draft.weightUnit?.value ?? "quintal"
  );
  const [ratePerUnit, setRatePerUnit] = useState(
    initialRate ?? initial?.ratePerUnit ?? draft.ratePerUnit?.value ?? ""
  );
  const [rateUnit, setRateUnit] = useState<WeightUnit>(
    initial?.rateUnit ?? draft.rateUnit?.value ?? "quintal"
  );

  const [deductions, setDeductions] = useState<DeductionInput[]>(
    initial?.deductions ??
      draft.deductions.map((d) => ({
        id: d.id,
        label: d.label,
        kind: d.kind,
        amountOrQty: d.amountOrQty,
        unit: d.unit,
      }))
  );

  const [payments, setPayments] = useState<PaymentInput[]>(
    initial?.payments ??
      (draft.payments.length > 0
        ? draft.payments.map((p) => ({
            id: p.id,
            amount: p.amount,
            mode: p.mode,
            isPendingPromise: false,
          }))
        : [{ id: "pay_1", amount: "", mode: "cash", isPendingPromise: false }])
  );

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const applyPreset = (name: string) => {
    const next = getPresetDefaults(name);
    if (!next) return;
    setError(null);
    setCropName(next.cropName);
    setGrossWeight(next.grossWeight);
    setNetWeight(next.netWeight);
    setWeightUnit(next.weightUnit);
    setRatePerUnit(next.ratePerUnit);
    setRateUnit(next.rateUnit);
    setDeductions(next.deductions);
    setPayments(next.payments);
  };

  const addDeduction = (kind: DeductionInput["kind"]) => {
    setDeductions((prev) => [
      ...prev,
      {
        id: `ded_${Date.now()}`,
        label: kind === "quantity" ? "Weight (kg)" : "Transport / Fee",
        kind,
        amountOrQty: "",
        unit: kind === "quantity" ? "kg" : undefined,
      },
    ]);
  };

  const addPayment = () => {
    setPayments((prev) => [
      ...prev,
      {
        id: `pay_${Date.now()}`,
        amount: "",
        mode: "cash",
        isPendingPromise: false,
      },
    ]);
  };

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      !cropName.trim() ||
      (!grossWeight.trim() && !netWeight.trim()) ||
      !ratePerUnit.trim()
    ) {
      setError(t.review.missingError);
      return;
    }

    setSubmitting(true);
    const cleanDeductions = deductions.filter(
      (d) => d.amountOrQty.trim() !== "" && Number(d.amountOrQty) > 0
    );
    const cleanPayments = payments.filter(
      (p) => p.amount.trim() !== "" && Number(p.amount) >= 0
    );
    const reconcileInput = {
      items: [
        {
          cropName: cropName.trim(),
          grossWeight: grossWeight.trim() || undefined,
          netWeight: netWeight.trim() || undefined,
          weightUnit,
          ratePerUnit: ratePerUnit.trim(),
          rateUnit,
        },
      ],
      deductions: cleanDeductions,
      payments: cleanPayments,
    };

    try {
      const res = await fetch("/api/reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reconcileInput),
      });

      const data = await res.json();
      if (!res.ok || !data.breakdown) {
        setError(data.error ?? "Unable to reconcile transaction.");
        return;
      }

      const now = new Date().toISOString();
      dispatchEvents([
        {
          type: "SALE_FIELD_UPDATED",
          field: "cropName",
          value: cropName.trim(),
          source: "manual",
          timestamp: now,
        },
        ...(grossWeight.trim()
          ? [
              {
                type: "SALE_FIELD_UPDATED" as const,
                field: "grossWeight" as const,
                value: grossWeight.trim(),
                source: "manual" as const,
                timestamp: now,
              },
            ]
          : []),
        {
          type: "SALE_FIELD_UPDATED",
          field: "weightUnit",
          value: weightUnit,
          source: "manual",
          timestamp: now,
        },
        {
          type: "SALE_FIELD_UPDATED",
          field: "ratePerUnit",
          value: ratePerUnit.trim(),
          source: "manual",
          timestamp: now,
        },
        {
          type: "SALE_FIELD_UPDATED",
          field: "rateUnit",
          value: rateUnit,
          source: "manual",
          timestamp: now,
        },
        ...cleanPayments.map((p) => ({
          type: "SALE_PAYMENT_ADDED" as const,
          payment: {
            id: p.id,
            amount: p.amount,
            mode: p.mode,
            confirmed: true,
          },
          timestamp: now,
        })),
        {
          type: "SALE_RECONCILED",
          outcome: data.breakdown.outcome,
          timestamp: now,
        },
      ]);
      setReconciliation(data.breakdown);
      router.push("/reconcile");
    } catch {
      // Seamless offline local calculation fallback
      const localBreakdown = reconcileSale(reconcileInput);
      setReconciliation(localBreakdown);
      router.push("/reconcile");
    } finally {
      setSubmitting(false);
    }
  };

  const handleListenSummary = () => {
    if (speaking) {
      stopTtsPlayback();
      setSpeaking(false);
      return;
    }
    const w = grossWeight || netWeight || "0";
    const r = ratePerUnit || "0";
    const p = payments[0]?.amount || "0";
    const cleanCrop = (cropName || "").split("(")[0].trim();
    const unitWord =
      locale === "hi" || locale === "mr"
        ? weightUnit === "quintal"
          ? "क्विंटल"
          : weightUnit === "kg"
            ? "किलो"
            : "टन"
        : weightUnit;

    const templates: Record<string, string> = {
      hi: `${cleanCrop || "फसल"}, वजन ${w} ${unitWord}, भाव ${r} रुपये, मिले ${p} रुपये।`,
      mr: `${cleanCrop || "पीक"}, वजन ${w} ${unitWord}, दर ${r} रुपये, मिळाले ${p} रुपये.`,
      kn: `${cleanCrop || "ಬೆಳೆ"}, ತೂಕ ${w} ${unitWord}, ದರ ${r} ರೂಪಾಯಿ, ಸಿಕ್ಕ ಹಣ ${p} ರೂಪಾಯಿ.`,
      ta: `${cleanCrop || "பயிர்"}, எடை ${w} ${unitWord}, விலை ${r} ரூபாய், பெற்றது ${p} ரூபாய்.`,
      ml: `${cleanCrop || "വിള"}, തൂക്കം ${w} ${unitWord}, വില ${r} രൂപ, ലഭിച്ചത് ${p} രൂപ.`,
      bn: `${cleanCrop || "ফসল"}, ওজন ${w} ${unitWord}, দর ${r} টাকা, পেয়েছেন ${p} টাকা।`,
      en: `${cleanCrop || "Crop"}, weight ${w} ${unitWord}, rate ${r} rupees, received ${p} rupees.`,
    };
    const text = templates[locale] ?? templates.en;

    void speakWithSarvamFallback({
      text,
      locale,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
  };

  const conversionHint =
    grossWeight &&
    !Number.isNaN(Number(grossWeight)) &&
    Number(grossWeight) > 0 &&
    weightUnit !== rateUnit
      ? weightUnit === "kg" && rateUnit === "quintal"
        ? `= ${(Number(grossWeight) / 100).toFixed(2)} quintals`
        : weightUnit === "quintal" && rateUnit === "kg"
          ? `= ${(Number(grossWeight) * 100).toFixed(0)} kg`
          : null
      : null;

  return (
    <div className="space-y-5">
      <StepProgress current={2} />

      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[var(--mn-dark-text)]">
            {t.review.title}
          </h1>
          <p className="text-xs text-[var(--mn-muted-text)]">
            {t.review.subtitle}
          </p>
        </div>
        <Link
          href="/voice"
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[var(--mn-soft-green)] px-3 py-2 text-xs font-semibold text-[var(--mn-primary)]"
        >
          <Mic className="h-3.5 w-3.5" />
          <span>{t.review.voiceBtn}</span>
        </Link>
      </div>

      {/* Unified Compact Audio & Voice Bar */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleListenSummary}
          className="mn-neu-card flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-[var(--mn-soft-green)] px-3 py-2.5 text-xs font-bold text-[var(--mn-primary)] transition-colors hover:bg-[#dcead9] cursor-pointer"
        >
          {speaking ? (
            <VolumeX className="h-4 w-4 shrink-0" />
          ) : (
            <Volume2 className="h-4 w-4 shrink-0" />
          )}
          <span className="truncate">
            {speaking ? t.reconcile.stopListenBtn : t.reconcile.listenBtn}
          </span>
        </button>

        <Link
          href="/voice"
          className="mn-neu-card flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-[var(--mn-surface)] px-3 py-2.5 text-xs font-bold text-[var(--mn-dark-text)] transition-colors hover:bg-[var(--mn-soft-green)]/40"
        >
          <Mic className="h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
          <span className="truncate">{t.review.voiceBtn}</span>
        </Link>
      </div>

      {/* Slim Demo Preset Pill */}
      <button
        type="button"
        onClick={() => applyPreset("wheat-shortfall")}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--mn-warm-accent-soft)] px-3.5 py-2 text-xs font-semibold text-[#6E470C] cursor-pointer hover:bg-[#faeac8]"
      >
        <Sparkles className="h-3.5 w-3.5 shrink-0" />
        <span>{t.review.quickPresetsLabel}</span>
      </button>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-[var(--mn-danger)]/30 bg-[var(--mn-danger-soft)] p-3.5 text-xs text-[var(--mn-danger)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleCalculate} className="space-y-5">
        {/* 1. Crop & Weight */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{t.review.cropSection}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3.5">
            <div className="flex flex-wrap gap-1.5">
              {CROP_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setCropName(chip)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                    cropName === chip
                      ? "border-[var(--mn-primary)] bg-[var(--mn-soft-green)] text-[var(--mn-primary)] font-semibold"
                      : "border-[var(--mn-border)] bg-[var(--mn-background)] text-[var(--mn-dark-text)]"
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--mn-muted-text)]">
                {t.review.cropLabel}
              </label>
              <input
                type="text"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder={t.review.cropPlaceholder}
                className="min-h-11 w-full rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--mn-muted-text)]">
                  {t.review.grossWeightLabel}
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={grossWeight}
                  onChange={(e) => setGrossWeight(e.target.value)}
                  placeholder="25"
                  className="min-h-11 w-full rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-3 text-sm"
                />
                {conversionHint && (
                  <p className="mt-1 text-[11px] font-medium text-[var(--mn-primary)]">
                    {conversionHint}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--mn-muted-text)]">
                  {t.review.weightUnitLabel}
                </label>
                <select
                  value={weightUnit}
                  onChange={(e) => setWeightUnit(e.target.value as WeightUnit)}
                  className="min-h-11 w-full rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-3 text-sm"
                >
                  <option value="quintal">{t.review.units.quintal}</option>
                  <option value="kg">{t.review.units.kg}</option>
                  <option value="tonne">{t.review.units.tonne}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--mn-muted-text)]">
                  {t.review.rateLabel}
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={ratePerUnit}
                  onChange={(e) => setRatePerUnit(e.target.value)}
                  placeholder="2400"
                  className="min-h-11 w-full rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--mn-muted-text)]">
                  {t.review.rateUnitLabel}
                </label>
                <select
                  value={rateUnit}
                  onChange={(e) => setRateUnit(e.target.value as WeightUnit)}
                  className="min-h-11 w-full rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-3 text-sm"
                >
                  <option value="quintal">{t.review.units.quintal}</option>
                  <option value="kg">{t.review.units.kg}</option>
                  <option value="tonne">{t.review.units.tonne}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--mn-muted-text)]">
                {t.review.netWeightLabel}
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={netWeight}
                onChange={(e) => setNetWeight(e.target.value)}
                placeholder={t.review.netWeightPlaceholder}
                className="min-h-11 w-full rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-3 text-sm"
              />
            </div>
          </CardContent>
        </Card>

        {/* 2. Deductions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-sm">{t.review.deductionsSection}</CardTitle>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => addDeduction("quantity")}
                className="inline-flex min-h-9 items-center rounded-lg bg-[var(--mn-soft-green)] px-2.5 text-xs font-semibold text-[var(--mn-primary)] cursor-pointer"
              >
                {t.review.addWeightDeduction}
              </button>
              <button
                type="button"
                onClick={() => addDeduction("transport")}
                className="inline-flex min-h-9 items-center rounded-lg bg-[var(--mn-soft-green)] px-2.5 text-xs font-semibold text-[var(--mn-primary)] cursor-pointer"
              >
                {t.review.addRupeeDeduction}
              </button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {deductions.length === 0 ? (
              <p className="text-xs text-[var(--mn-muted-text)]">
                {t.review.noDeductions}
              </p>
            ) : (
              deductions.map((ded, idx) => (
                <div
                  key={ded.id}
                  className="grid grid-cols-[1fr_84px_auto] items-center gap-2 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] p-2"
                >
                  <input
                    type="text"
                    value={ded.label}
                    onChange={(e) => {
                      const next = [...deductions];
                      next[idx] = { ...ded, label: e.target.value };
                      setDeductions(next);
                    }}
                    className="min-h-10 rounded-lg border border-[var(--mn-border)] bg-[var(--mn-surface)] px-2.5 text-xs"
                  />
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={ded.amountOrQty}
                    placeholder={ded.kind === "quantity" ? "kg" : "₹"}
                    onChange={(e) => {
                      const next = [...deductions];
                      next[idx] = { ...ded, amountOrQty: e.target.value };
                      setDeductions(next);
                    }}
                    className="min-h-10 rounded-lg border border-[var(--mn-border)] bg-[var(--mn-surface)] px-2.5 text-xs"
                  />
                  <button
                    type="button"
                    aria-label="Remove deduction"
                    onClick={() =>
                      setDeductions(deductions.filter((_, i) => i !== idx))
                    }
                    className="flex h-10 w-9 items-center justify-center rounded-lg text-[var(--mn-danger)] hover:bg-[var(--mn-danger-soft)] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* 3. Payments Received */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm">{t.review.paymentsSection}</CardTitle>
            <button
              type="button"
              onClick={addPayment}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-[var(--mn-soft-green)] px-2.5 text-xs font-semibold text-[var(--mn-primary)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.review.addPayment}</span>
            </button>
          </CardHeader>
          <CardContent className="space-y-3">
            {payments.map((pay, idx) => (
              <div
                key={pay.id}
                className="space-y-2 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] p-2.5"
              >
                <div className="grid grid-cols-[96px_1fr_auto] items-center gap-2">
                  <select
                    value={pay.mode}
                    onChange={(e) => {
                      const next = [...payments];
                      next[idx] = {
                        ...pay,
                        mode: e.target.value as PaymentInput["mode"],
                      };
                      setPayments(next);
                    }}
                    className="min-h-10 rounded-lg border border-[var(--mn-border)] bg-[var(--mn-surface)] px-2 text-xs"
                  >
                    <option value="cash">{t.review.paymentModes.cash}</option>
                    <option value="upi">{t.review.paymentModes.upi}</option>
                    <option value="bank">{t.review.paymentModes.bank}</option>
                    <option value="advance">{t.review.paymentModes.advance}</option>
                  </select>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={pay.amount}
                    placeholder="₹"
                    onChange={(e) => {
                      const next = [...payments];
                      next[idx] = { ...pay, amount: e.target.value };
                      setPayments(next);
                    }}
                    className="min-h-10 rounded-lg border border-[var(--mn-border)] bg-[var(--mn-surface)] px-2.5 text-xs"
                  />
                  <button
                    type="button"
                    aria-label="Remove payment"
                    onClick={() =>
                      setPayments(payments.filter((_, i) => i !== idx))
                    }
                    className="flex h-10 w-9 items-center justify-center rounded-lg text-[var(--mn-danger)] hover:bg-[var(--mn-danger-soft)] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <label className="flex items-center gap-2 text-xs text-[var(--mn-muted-text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(pay.isPendingPromise)}
                    onChange={(e) => {
                      const next = [...payments];
                      next[idx] = { ...pay, isPendingPromise: e.target.checked };
                      setPayments(next);
                    }}
                    className="h-4 w-4 accent-[var(--mn-primary)]"
                  />
                  <span>{t.review.pendingPromise}</span>
                </label>
              </div>
            ))}
          </CardContent>
        </Card>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          <Calculator className="h-5 w-5" />
          <span>{submitting ? t.review.submittingBtn : t.review.submitBtn}</span>
        </Button>
      </form>
    </div>
  );
}

function ReviewTransactionContent() {
  const searchParams = useSearchParams();
  const preset = searchParams.get("preset");
  const crop = searchParams.get("crop");
  const rate = searchParams.get("rate");
  return (
    <ReviewTransactionForm
      key={`${preset ?? "default"}-${crop ?? ""}-${rate ?? ""}`}
      preset={preset}
      initialCrop={crop}
      initialRate={rate}
    />
  );
}

export default function ReviewTransactionPage() {
  const { t } = useLocale();
  return (
    <MobileShell title={t.review.title}>
      <Suspense fallback={<div className="p-4 text-xs">Loading...</div>}>
        <ReviewTransactionContent />
      </Suspense>
    </MobileShell>
  );
}
