"use client";

import React from "react";
import { CheckCircle2, AlertTriangle, Receipt } from "lucide-react";
import type { ReconciliationBreakdown } from "@/finance/types";
import { useLocale } from "@/lib/i18n/locale-provider";
import { cn } from "@/lib/cn";

interface PaperReceiptCardProps {
  receiptId: string;
  cropName: string;
  createdAt: string;
  weightLabel?: string;
  rateLabel?: string;
  breakdown: ReconciliationBreakdown;
  compact?: boolean;
  onClick?: () => void;
}

function formatINR(value: string): string {
  const num = Number(value);
  if (Number.isNaN(num)) return `₹${value}`;
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function PaperReceiptCard({
  receiptId,
  cropName,
  createdAt,
  weightLabel,
  rateLabel,
  breakdown,
  compact = false,
  onClick,
}: PaperReceiptCardProps) {
  const { t } = useLocale();
  const outcomeMeta = t.reconcile.outcomes[breakdown.outcome];
  const isGood =
    breakdown.outcome === "MATCHED" || breakdown.outcome === "HIGHER_PAYMENT";
  const isWarn =
    breakdown.outcome === "PARTIALLY_PAID" ||
    breakdown.outcome === "MISSING_INFORMATION";

  const shortCode = `MN-${receiptId.replace(/[^a-zA-Z0-9]/g, "").slice(-4).toUpperCase() || "1001"}`;
  const formattedDate = new Date(createdAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const Wrapper = onClick ? "button" : "div";

  return (
    <Wrapper
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "w-full text-left rounded-2xl border border-[#E6DFCE] bg-[#FFFDF7] shadow-xs overflow-hidden transition-shadow",
        onClick && "cursor-pointer hover:shadow-md active:scale-[0.99]"
      )}
    >
      {/* Top Perforated Header */}
      <div className="flex items-center justify-between border-b border-dashed border-[#D6CEBA] bg-[#FAF5E8] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-[var(--mn-primary)]" />
          <span className="font-mono text-xs font-bold tracking-wider text-[var(--mn-dark-text)]">
            #{shortCode}
          </span>
        </div>
        <span className="text-[11px] font-medium text-[var(--mn-muted-text)]">
          {formattedDate}
        </span>
      </div>

      {/* Receipt Body */}
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-base font-bold text-[var(--mn-dark-text)]">
              {cropName}
            </p>
            {(weightLabel || rateLabel) && (
              <p className="text-xs text-[var(--mn-muted-text)]">
                {[weightLabel, rateLabel].filter(Boolean).join(" • ")}
              </p>
            )}
          </div>

          {/* Stamped Outcome Pill */}
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
              isGood
                ? "border-[var(--mn-primary)]/40 bg-[var(--mn-soft-green)] text-[var(--mn-primary)]"
                : isWarn
                  ? "border-[var(--mn-warm-accent)] bg-[var(--mn-warm-accent-soft)] text-[var(--mn-dark-text)]"
                  : "border-[var(--mn-danger)]/40 bg-[var(--mn-danger-soft)] text-[var(--mn-danger)]"
            )}
          >
            {isGood ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : (
              <AlertTriangle className="h-3 w-3" />
            )}
            <span>{outcomeMeta.title}</span>
          </span>
        </div>

        {!compact && (
          <div className="space-y-1.5 border-y border-dashed border-[#D6CEBA] py-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[var(--mn-muted-text)]">
                {t.reconcile.grossAmount}
              </span>
              <span className="font-semibold">
                {formatINR(breakdown.grossAmount)}
              </span>
            </div>
            {Number(breakdown.quantityDeductionAmount) > 0 && (
              <div className="flex justify-between">
                <span className="text-[var(--mn-muted-text)]">
                  {t.reconcile.quantityDeduction}
                </span>
                <span className="text-[var(--mn-danger)]">
                  - {formatINR(breakdown.quantityDeductionAmount)}
                </span>
              </div>
            )}
            {Number(breakdown.monetaryDeductionAmount) > 0 && (
              <div className="flex justify-between">
                <span className="text-[var(--mn-muted-text)]">
                  {t.reconcile.monetaryDeduction}
                </span>
                <span className="text-[var(--mn-danger)]">
                  - {formatINR(breakdown.monetaryDeductionAmount)}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Totals Row */}
        <div className="grid grid-cols-3 gap-2 pt-0.5 text-xs">
          <div>
            <p className="text-[11px] text-[var(--mn-muted-text)]">
              {t.history.expected}
            </p>
            <p className="font-bold text-[var(--mn-primary)]">
              {formatINR(breakdown.expectedPayment)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--mn-muted-text)]">
              {t.history.received}
            </p>
            <p className="font-bold text-[var(--mn-dark-text)]">
              {formatINR(breakdown.totalReceived)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-[var(--mn-muted-text)]">
              {t.history.diff}
            </p>
            <p
              className={cn(
                "font-bold",
                Number(breakdown.difference) > 0
                  ? "text-[var(--mn-danger)]"
                  : "text-[var(--mn-primary)]"
              )}
            >
              {formatINR(String(Math.abs(Number(breakdown.difference))))}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Perforated Strip */}
      <div className="h-2 border-t border-dashed border-[#D6CEBA] bg-[#FAF5E8]" />
    </Wrapper>
  );
}
