"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Camera,
  Share2,
  Info,
  BookmarkCheck,
} from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTransactionDraft } from "@/transactions/transaction-provider";
import { saveLocalSale } from "@/db/local-history";
import type { ReconciliationOutcome } from "@/finance/types";
import { cn } from "@/lib/cn";

const OUTCOME_META: Record<
  ReconciliationOutcome,
  { title: string; tone: "good" | "warn" | "danger"; summary: string }
> = {
  MATCHED: {
    title: "Payment Matched",
    tone: "good",
    summary: "The received payment matches the expected calculation.",
  },
  UNEXPLAINED_SHORTFALL: {
    title: "Unexplained Shortfall",
    tone: "danger",
    summary:
      "You received less than the expected amount, and the difference is not explained by recorded deductions.",
  },
  PARTIALLY_PAID: {
    title: "Partially Paid",
    tone: "warn",
    summary: "Part of the payment is still pending as promised by the buyer.",
  },
  HIGHER_PAYMENT: {
    title: "Higher Payment Received",
    tone: "good",
    summary: "You received more than the calculated expected payment.",
  },
  MISSING_INFORMATION: {
    title: "Missing Information",
    tone: "warn",
    summary: "Some required crop weight or rate details are missing.",
  },
  SOURCE_CONFLICT: {
    title: "Source Conflict",
    tone: "danger",
    summary: "Values on the receipt differ from the confirmed sale figures.",
  },
};

function formatINR(value: string): string {
  const num = Number(value);
  if (Number.isNaN(num)) return `₹${value}`;
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function ReconcileResultsPage() {
  const { reconciliation, draft, dispatchEvent } = useTransactionDraft();
  const [saved, setSaved] = useState(false);

  const handleSaveLocal = () => {
    if (!reconciliation) return;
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
    // Best-effort cloud sync when Supabase is configured & user is signed in
    void fetch("/api/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idempotencyKey: saleId,
        cropName,
        breakdown: reconciliation,
      }),
    }).catch(() => {});
    setSaved(true);
  };

  if (!reconciliation) {
    return (
      <MobileShell title="Reconciliation Results">
        <Card>
          <CardHeader>
            <CardTitle>No Calculation Yet</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs text-[var(--mn-muted-text)]">
            <p>
              Enter or review your crop sale details first to run the server-side
              reconciliation.
            </p>
            <Link
              href="/review"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--mn-primary)] px-4 py-2.5 text-xs font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Go to Review & Confirm</span>
            </Link>
          </CardContent>
        </Card>
      </MobileShell>
    );
  }

  const meta = OUTCOME_META[reconciliation.outcome];

  return (
    <MobileShell title="Hisaab Result">
      <div className="space-y-4">
        {/* Outcome Banner */}
        <div
          className={cn(
            "rounded-3xl border p-5",
            meta.tone === "good"
              ? "border-[var(--mn-primary)]/30 bg-[var(--mn-soft-green)]"
              : meta.tone === "warn"
                ? "border-[var(--mn-warm-accent)] bg-[var(--mn-warm-accent-soft)]"
                : "border-[var(--mn-danger)]/40 bg-[var(--mn-danger-soft)]"
          )}
        >
          <div className="flex items-start gap-3">
            {meta.tone === "good" ? (
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[var(--mn-primary)]" />
            ) : (
              <AlertTriangle
                className={cn(
                  "mt-0.5 h-6 w-6 shrink-0",
                  meta.tone === "danger"
                    ? "text-[var(--mn-danger)]"
                    : "text-[var(--mn-dark-text)]"
                )}
              />
            )}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--mn-muted-text)]">
                {draft.cropName?.value ?? "Crop Sale"}
              </p>
              <h1 className="text-lg font-bold text-[var(--mn-dark-text)]">
                {meta.title}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[var(--mn-dark-text)]">
                {meta.summary}
              </p>
            </div>
          </div>
        </div>

        {/* Exact Breakdown Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Authoritative Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--mn-muted-text)]">Gross Amount</span>
              <span className="font-semibold">
                {formatINR(reconciliation.grossAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--mn-muted-text)]">
                Quantity Deduction
              </span>
              <span className="font-medium text-[var(--mn-danger)]">
                - {formatINR(reconciliation.quantityDeductionAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--mn-muted-text)]">
                Monetary Deductions
              </span>
              <span className="font-medium text-[var(--mn-danger)]">
                - {formatINR(reconciliation.monetaryDeductionAmount)}
              </span>
            </div>
            <div className="border-t border-[var(--mn-border)] pt-2 flex justify-between font-bold">
              <span>Expected Payment</span>
              <span className="text-[var(--mn-primary)]">
                {formatINR(reconciliation.expectedPayment)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--mn-muted-text)]">Total Received</span>
              <span className="font-semibold">
                {formatINR(reconciliation.totalReceived)}
              </span>
            </div>
            <div className="border-t border-[var(--mn-border)] pt-2 flex justify-between text-base font-bold">
              <span>
                {Number(reconciliation.difference) >= 0
                  ? "Unexplained Difference"
                  : "Extra Received"}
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
          <div className="space-y-1.5 rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-3 text-xs text-[var(--mn-muted-text)]">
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
            <span>Edit Details</span>
          </Link>
          <Link
            href="/receipt"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--mn-soft-green)] px-3 py-2 text-xs font-semibold text-[var(--mn-primary)]"
          >
            <Camera className="h-4 w-4" />
            <span>Check Receipt</span>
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
          <span>{saved ? "Saved to History" : "Save Record to History"}</span>
        </Button>

        <Link
          href="/share"
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--mn-primary)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--mn-primary-hover)]"
        >
          <Share2 className="h-4 w-4" />
          <span>Save & Share Proof</span>
        </Link>
      </div>
    </MobileShell>
  );
}
