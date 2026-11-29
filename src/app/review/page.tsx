"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Calculator,
  Mic,
  Plus,
  Sparkles,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTransactionDraft } from "@/transactions/transaction-provider";
import type { DeductionInput, PaymentInput, WeightUnit } from "@/finance/types";

export default function ReviewTransactionPage() {
  const router = useRouter();
  const { draft, dispatchEvent, setReconciliation } = useTransactionDraft();

  const [cropName, setCropName] = useState(draft.cropName?.value ?? "");
  const [grossWeight, setGrossWeight] = useState(draft.grossWeight?.value ?? "");
  const [netWeight, setNetWeight] = useState("");
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(
    draft.weightUnit?.value ?? "quintal"
  );
  const [ratePerUnit, setRatePerUnit] = useState(draft.ratePerUnit?.value ?? "");
  const [rateUnit, setRateUnit] = useState<WeightUnit>(
    draft.rateUnit?.value ?? "quintal"
  );

  const [deductions, setDeductions] = useState<DeductionInput[]>(
    draft.deductions.map((d) => ({
      id: d.id,
      label: d.label,
      kind: d.kind,
      amountOrQty: d.amountOrQty,
      unit: d.unit,
    }))
  );

  const [payments, setPayments] = useState<PaymentInput[]>(
    draft.payments.length > 0
      ? draft.payments.map((p) => ({
          id: p.id,
          amount: p.amount,
          mode: p.mode,
        }))
      : [{ id: "pay_1", amount: "", mode: "cash" }]
  );

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadWheatDemo = () => {
    setCropName("Wheat (गेहूँ)");
    setGrossWeight("25");
    setNetWeight("");
    setWeightUnit("quintal");
    setRatePerUnit("2400");
    setRateUnit("quintal");
    setDeductions([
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
    ]);
    setPayments([
      {
        id: "demo_pay_1",
        amount: "53000",
        mode: "cash",
      },
    ]);
    setError(null);
  };

  const addDeduction = (kind: DeductionInput["kind"]) => {
    setDeductions((prev) => [
      ...prev,
      {
        id: `ded_${Date.now()}`,
        label: kind === "quantity" ? "Weight Deduction" : "Transport / Fee",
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
      },
    ]);
  };

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!cropName.trim() || (!grossWeight.trim() && !netWeight.trim()) || !ratePerUnit.trim()) {
      setError("Please enter crop name, weight, and rate before calculating.");
      return;
    }

    setSubmitting(true);
    try {
      const cleanDeductions = deductions.filter(
        (d) => d.amountOrQty.trim() !== "" && Number(d.amountOrQty) > 0
      );
      const cleanPayments = payments.filter(
        (p) => p.amount.trim() !== "" && Number(p.amount) >= 0
      );

      const res = await fetch("/api/reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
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
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.breakdown) {
        setError(data.error ?? "Unable to reconcile transaction.");
        return;
      }

      const now = new Date().toISOString();
      dispatchEvent({
        type: "SALE_FIELD_UPDATED",
        field: "cropName",
        value: cropName.trim(),
        source: "manual",
        timestamp: now,
      });
      dispatchEvent({
        type: "SALE_RECONCILED",
        outcome: data.breakdown.outcome,
        timestamp: now,
      });
      setReconciliation(data.breakdown);
      router.push("/reconcile");
    } catch {
      setError("Network error while calculating hisaab.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MobileShell title="Review & Confirm">
      <form onSubmit={handleCalculate} className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-[var(--mn-dark-text)]">
              Review & Confirm
            </h1>
            <p className="text-xs text-[var(--mn-muted-text)]">
              Verify figures before calculating exact payment
            </p>
          </div>
          <Link
            href="/voice"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--mn-soft-green)] px-3 py-2 text-xs font-semibold text-[var(--mn-primary)]"
          >
            <Mic className="h-3.5 w-3.5" />
            <span>Voice</span>
          </Link>
        </div>

        {/* Explicit Demo Fixture Loader */}
        <button
          type="button"
          onClick={loadWheatDemo}
          className="flex w-full items-center justify-between rounded-2xl border border-[var(--mn-warm-accent)]/60 bg-[var(--mn-warm-accent-soft)] px-4 py-3 text-left text-xs font-semibold text-[var(--mn-dark-text)] cursor-pointer hover:bg-[#faeac8]"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>Load 25 Quintal Wheat Demo Case</span>
          </span>
          <span className="underline">Fill</span>
        </button>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-[var(--mn-danger)]/30 bg-[var(--mn-danger-soft)] p-3 text-xs text-[var(--mn-danger)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Crop & Weight */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">1. Crop & Weight</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--mn-muted-text)]">
                Crop Name
              </label>
              <input
                type="text"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder="e.g. Wheat (गेहूँ)"
                className="min-h-11 w-full rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--mn-muted-text)]">
                  Gross Weight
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
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--mn-muted-text)]">
                  Weight Unit
                </label>
                <select
                  value={weightUnit}
                  onChange={(e) => setWeightUnit(e.target.value as WeightUnit)}
                  className="min-h-11 w-full rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-3 text-sm"
                >
                  <option value="quintal">Quintal (100 kg)</option>
                  <option value="kg">Kilogram (kg)</option>
                  <option value="tonne">Tonne (1000 kg)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--mn-muted-text)]">
                  Rate (₹)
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
                  Rate Unit
                </label>
                <select
                  value={rateUnit}
                  onChange={(e) => setRateUnit(e.target.value as WeightUnit)}
                  className="min-h-11 w-full rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-3 text-sm"
                >
                  <option value="quintal">Per Quintal</option>
                  <option value="kg">Per kg</option>
                  <option value="tonne">Per Tonne</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--mn-muted-text)]">
                Net Weight (optional, if already weighed after kadta)
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={netWeight}
                onChange={(e) => setNetWeight(e.target.value)}
                placeholder="Leave blank if using gross weight"
                className="min-h-11 w-full rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-3 text-sm"
              />
            </div>
          </CardContent>
        </Card>

        {/* Deductions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm">2. Deductions</CardTitle>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => addDeduction("quantity")}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-[var(--mn-soft-green)] px-2.5 text-xs font-semibold text-[var(--mn-primary)] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Weight</span>
              </button>
              <button
                type="button"
                onClick={() => addDeduction("transport")}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-[var(--mn-soft-green)] px-2.5 text-xs font-semibold text-[var(--mn-primary)] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>₹ Fee</span>
              </button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {deductions.length === 0 ? (
              <p className="text-xs text-[var(--mn-muted-text)]">
                No deductions added yet.
              </p>
            ) : (
              deductions.map((ded, idx) => (
                <div
                  key={ded.id}
                  className="grid grid-cols-[1fr_92px_auto] items-center gap-2 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] p-2"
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

        {/* Payments Received */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm">3. Payments Received</CardTitle>
            <button
              type="button"
              onClick={addPayment}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-[var(--mn-soft-green)] px-2.5 text-xs font-semibold text-[var(--mn-primary)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {payments.map((pay, idx) => (
              <div
                key={pay.id}
                className="grid grid-cols-[100px_1fr_auto] items-center gap-2 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] p-2"
              >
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
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="bank">Bank</option>
                  <option value="advance">Advance</option>
                </select>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={pay.amount}
                  placeholder="Amount ₹"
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
            ))}
          </CardContent>
        </Card>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          <Calculator className="h-5 w-5" />
          <span>{submitting ? "Calculating..." : "Confirm & Calculate Hisaab"}</span>
        </Button>
      </form>
    </MobileShell>
  );
}
