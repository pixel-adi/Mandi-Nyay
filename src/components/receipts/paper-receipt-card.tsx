"use client";

import React from "react";
import { CheckCircle2, AlertTriangle, Mic, Receipt, Trash2 } from "lucide-react";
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
  onDelete?: () => void;
  onContinueVoice?: () => void;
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
  onDelete,
  onContinueVoice,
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

  return (
    <div className="drop-shadow-[0_4px_10px_rgba(37,52,44,0.07)]">
      <div className="overflow-hidden rounded-t-2xl border-x border-t border-[#E6DFCE] bg-[#FFFDF7]">
        {/* Top Perforated Header (Trash button sits cleanly here, zero overlap) */}
        <div className="flex items-center justify-between gap-2 border-b border-dashed border-[#D6CEBA] bg-[#FAF5E8] px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Receipt className="h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
            <span className="font-mono text-xs font-bold tracking-wider text-[var(--mn-dark-text)]">
              #{shortCode}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-medium text-[var(--mn-muted-text)]">
              {formattedDate}
            </span>
            {onContinueVoice && (
              <button
                type="button"
                aria-label="Continue in Voice"
                onClick={(e) => {
                  e.stopPropagation();
                  onContinueVoice();
                }}
                className="inline-flex h-7 items-center gap-1 rounded-lg bg-[var(--mn-soft-green)] px-2 text-[11px] font-bold text-[var(--mn-primary)] hover:bg-[var(--mn-primary)] hover:text-white cursor-pointer"
              >
                <Mic className="h-3 w-3" />
                <span>Voice</span>
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                aria-label="Delete record"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--mn-danger)]/80 hover:bg-[var(--mn-danger-soft)] hover:text-[var(--mn-danger)] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Clickable Receipt Body */}
        <div
          role={onClick ? "button" : undefined}
          tabIndex={onClick ? 0 : undefined}
          onClick={onClick}
          onKeyDown={(e) => {
            if (onClick && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              onClick();
            }
          }}
          className={cn(
            "space-y-3 p-4 text-left",
            onClick && "cursor-pointer hover:bg-[#FCF9EF] transition-colors"
          )}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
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
            <div className="space-y-1.5 border-y border-dashed border-[#D6CEBA] py-2.5 text-xs tabular-nums">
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
          <div className="grid grid-cols-3 gap-2 pt-0.5 text-xs tabular-nums">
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
      </div>

      {/* Realistic Torn-Paper Jagged Bottom Edge */}
      <svg
        viewBox="0 0 360 12"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="block h-3 w-full"
      >
        <path
          d="M0,0 L360,0 L360,2 L350,11 L340,2 L330,11 L320,2 L310,11 L300,2 L290,11 L280,2 L270,11 L260,2 L250,11 L240,2 L230,11 L220,2 L210,11 L200,2 L190,11 L180,2 L170,11 L160,2 L150,11 L140,2 L130,11 L120,2 L110,11 L100,2 L90,11 L80,2 L70,11 L60,2 L50,11 L40,2 L30,11 L20,2 L10,11 L0,2 Z"
          fill="#FFFDF7"
          stroke="#E6DFCE"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
