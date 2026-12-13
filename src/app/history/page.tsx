"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Decimal from "decimal.js";
import { Download, Plus, Search, History as HistoryIcon, Mic } from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { PaperReceiptCard } from "@/components/receipts/paper-receipt-card";
import { Card, CardContent } from "@/components/ui/card";
import {
  deleteLocalSale,
  filterSavedSales,
  saveLocalSale,
  type HistoryOutcomeFilter,
  type HistoryPeriodFilter,
} from "@/db/local-history";
import { useLocalSales } from "@/db/use-local-sales";
import { useLocale } from "@/lib/i18n/locale-provider";
import { getRatesCopy } from "@/lib/rates/rates-i18n";
import { formatINRCompact } from "@/lib/finance/format-inr";
import { useTransactionDraft } from "@/transactions/transaction-provider";
import { cn } from "@/lib/cn";

export default function HistoryPage() {
  const router = useRouter();
  const { t, locale } = useLocale();
  const rCopy = getRatesCopy(locale);
  const sales = useLocalSales();
  const { setReconciliation, dispatchEvent } = useTransactionDraft();

  const [query, setQuery] = useState("");
  const [outcome, setOutcome] = useState<HistoryOutcomeFilter>("ALL");
  const [period, setPeriod] = useState<HistoryPeriodFilter>("all");

  const filtered = useMemo(
    () => filterSavedSales(sales, { query, outcome, period }),
    [sales, query, outcome, period]
  );

  const totals = useMemo(() => {
    let expected = new Decimal(0);
    let received = new Decimal(0);
    let caught = new Decimal(0);
    for (const s of filtered) {
      expected = expected.plus(s.breakdown.expectedPayment || 0);
      received = received.plus(s.breakdown.totalReceived || 0);
      if (s.breakdown.outcome === "UNEXPLAINED_SHORTFALL") {
        caught = caught.plus(s.breakdown.difference || 0);
      }
    }
    return {
      expected: expected.toNumber().toLocaleString("en-IN"),
      received: received.toNumber().toLocaleString("en-IN"),
      caught: formatINRCompact(caught.toNumber()),
    };
  }, [filtered]);

  const handleDelete = (id: string) => {
    deleteLocalSale(id);
    window.dispatchEvent(new Event("mandi-nyay-history-change"));
  };

  const handleExportFpoCsv = () => {
    const header = [
      "Sale ID",
      "Date",
      "Crop",
      "Weight",
      "Rate",
      "Payable (INR)",
      "Received (INR)",
      "Difference (INR)",
      "Status",
      "Source",
    ];
    const rows = filtered.map((s) => [
      s.id,
      s.createdAt,
      `"${s.cropName.replace(/"/g, '""')}"`,
      `"${s.weightLabel}"`,
      `"${s.rateLabel}"`,
      s.breakdown.expectedPayment,
      s.breakdown.totalReceived,
      s.breakdown.difference,
      s.breakdown.outcome,
      s.receiptSource,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mandi-nyay-fpo-ledger.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadSampleHistory = () => {
    const now = new Date().toISOString();
    saveLocalSale({
      id: "demo_wheat_rabi",
      cropName: "Wheat (गेहूँ)",
      createdAt: now,
      weightLabel: "25 quintal",
      rateLabel: "₹2,400/quintal",
      receiptSource: "voice",
      source: "local-trial",
      breakdown: {
        outcome: "UNEXPLAINED_SHORTFALL",
        grossAmount: "60000.00",
        quantityDeductionAmount: "2400.00",
        monetaryDeductionAmount: "2000.00",
        expectedPayment: "55600.00",
        totalReceived: "53000.00",
        pendingPromisedAmount: "0.00",
        difference: "2600.00",
        effectiveWeightKg: "2400.00",
        warnings: [],
        missingFields: [],
      },
    });
    saveLocalSale({
      id: "demo_onion_rabi",
      cropName: "Onion (प्याज)",
      createdAt: now,
      weightLabel: "40 quintal",
      rateLabel: "₹1,500/quintal",
      receiptSource: "manual",
      source: "local-trial",
      breakdown: {
        outcome: "PARTIALLY_PAID",
        grossAmount: "60000.00",
        quantityDeductionAmount: "0.00",
        monetaryDeductionAmount: "1000.00",
        expectedPayment: "59000.00",
        totalReceived: "29000.00",
        pendingPromisedAmount: "30000.00",
        difference: "30000.00",
        effectiveWeightKg: "4000.00",
        warnings: [],
        missingFields: [],
      },
    });
    window.dispatchEvent(new Event("mandi-nyay-history-change"));
  };

  const outcomeChips: Array<{ id: HistoryOutcomeFilter; label: string }> = [
    { id: "ALL", label: t.history.chips.all },
    { id: "UNEXPLAINED_SHORTFALL", label: t.history.chips.shortfall },
    { id: "MATCHED", label: t.history.chips.matched },
    { id: "PARTIALLY_PAID", label: t.history.chips.partial },
  ];

  const periodChips: Array<{ id: HistoryPeriodFilter; label: string }> = [
    { id: "all", label: t.history.chips.allTime },
    { id: "today", label: t.history.chips.today },
    { id: "7d", label: t.history.chips.days7 },
    { id: "30d", label: t.history.chips.days30 },
  ];

  const searchPlaceholder = t.history.searchPlaceholder;

  return (
    <MobileShell title={t.history.title} greenHeader>
      {/* Curved Deep Green Header with Embedded Search */}
      <div className="rounded-b-[28px] bg-[var(--mn-primary)] px-4 pt-2 pb-10 text-white space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold">{t.history.title}</h1>
            <p className="text-xs text-white/80">{t.history.subtitle}</p>
          </div>
          <Link
            href="/review"
            className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-xl bg-[var(--mn-warm-accent)] px-3 py-2 text-xs font-bold text-[var(--mn-dark-text)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.history.newBtn.replace(/^\+\s*/, "")}</span>
          </Link>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="min-h-11 w-full rounded-2xl border border-white/20 bg-white/15 pl-10 pr-4 text-sm text-white placeholder:text-white/70 focus:bg-white/20 focus:outline-none"
          />
        </div>
      </div>

      {/* Overlapping Summary & Filter Section */}
      <div className="-mt-6 space-y-4 px-4">
        {/* Summary Totals Card */}
        <Card className="shadow-sm">
          <CardContent className="grid grid-cols-3 gap-2 p-3.5 text-center">
            <div>
              <p className="text-[11px] text-[var(--mn-muted-text)]">
                {t.history.receiptsCount}
              </p>
              <p className="text-base font-bold text-[var(--mn-dark-text)]">
                {filtered.length}
              </p>
            </div>
            <div className="border-x border-[var(--mn-border)]">
              <p className="text-[11px] text-[var(--mn-muted-text)]">
                {t.history.expected}
              </p>
              <p className="text-sm font-bold text-[var(--mn-primary)]">
                ₹{totals.expected}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[var(--mn-muted-text)]">
                {t.history.received}
              </p>
              <p className="text-sm font-bold text-[var(--mn-dark-text)]">
                ₹{totals.received}
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--mn-warm-accent-soft)] px-4 py-2.5 text-xs font-bold text-[#6E470C]">
          <span>
            {locale === "hi" ? "पकड़े गए अंतर" : "Shortfalls Caught"}:{" "}
            {totals.caught}
          </span>
          <div className="flex items-center gap-2">
            <span>
              {filtered.length} {locale === "hi" ? "पर्चियाँ" : "Receipts"}
            </span>
            {filtered.length > 0 && (
              <button
                type="button"
                onClick={handleExportFpoCsv}
                className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[var(--mn-primary)] shadow-xs cursor-pointer hover:bg-white"
              >
                <Download className="h-3 w-3" />
                <span>{locale === "hi" ? "लिस्ट डाउनलोड" : "Download List"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Easy Filter Chips */}
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {outcomeChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setOutcome(chip.id)}
                className={cn(
                  "min-h-9 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer",
                  outcome === chip.id
                    ? "border-[var(--mn-primary)] bg-[var(--mn-primary)] text-white"
                    : "border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-dark-text)]"
                )}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {periodChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setPeriod(chip.id)}
                className={cn(
                  "min-h-8 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer",
                  period === chip.id
                    ? "border-[var(--mn-warm-accent)] bg-[var(--mn-warm-accent-soft)] font-semibold text-[var(--mn-dark-text)]"
                    : "border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-muted-text)]"
                )}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* Voice Query Pill (Voice-First History Lookup) */}
        <Link
          href="/voice"
          className="mn-neu-pill flex min-h-12 items-center justify-center gap-2 rounded-full border border-[var(--mn-primary)]/25 bg-[var(--mn-soft-green)] px-4 py-2.5 text-xs font-bold text-[var(--mn-primary)]"
        >
          <Mic className="h-4 w-4 shrink-0" />
          <span>{t.history.voiceAskPill}</span>
        </Link>

        {/* Saved Paper Receipts */}
        {filtered.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--mn-soft-green)] text-[var(--mn-primary)]">
                <HistoryIcon className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold text-[var(--mn-dark-text)]">
                {t.history.emptyTitle}
              </p>
              <p className="text-xs text-[var(--mn-muted-text)]">
                {t.history.emptyDesc}
              </p>
              <Link
                href="/review?preset=wheat-shortfall"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--mn-soft-green)] px-4 py-2 text-xs font-semibold text-[var(--mn-primary)]"
              >
                {t.history.tryDemoBtn}
              </Link>
              {sales.length === 0 && (
                <button
                  type="button"
                  onClick={handleLoadSampleHistory}
                  className="inline-flex min-h-10 items-center rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-3 py-1.5 text-xs font-semibold text-[var(--mn-dark-text)] cursor-pointer hover:bg-[var(--mn-soft-green)]/30"
                >
                  {t.history.loadSampleBtn}
                </button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filtered.map((item) => {
              const canSettle =
                item.breakdown.outcome === "PARTIALLY_PAID" ||
                item.breakdown.outcome === "UNEXPLAINED_SHORTFALL";
              return (
                <div key={item.id} className="space-y-2">
                  <PaperReceiptCard
                    receiptId={item.id}
                    cropName={item.cropName}
                    createdAt={item.createdAt}
                    weightLabel={item.weightLabel}
                    rateLabel={item.rateLabel}
                    breakdown={item.breakdown}
                    onDelete={() => handleDelete(item.id)}
                    onContinueVoice={() => {
                      if (item.voiceChatId) {
                        router.push(`/voice?chat=${encodeURIComponent(item.voiceChatId)}`);
                      } else {
                        router.push(`/voice?sale=${encodeURIComponent(item.id)}`);
                      }
                    }}
                    onClick={() => {
                      dispatchEvent({
                        type: "SALE_FIELD_UPDATED",
                        field: "cropName",
                        value: item.cropName,
                        source: "manual",
                        timestamp: new Date().toISOString(),
                      });
                      setReconciliation(item.breakdown);
                      router.push("/reconcile");
                    }}
                  />
                  {canSettle && (
                    <button
                      type="button"
                      onClick={() => {
                        saveLocalSale({
                          ...item,
                          breakdown: {
                            ...item.breakdown,
                            outcome: "MATCHED",
                            totalReceived: item.breakdown.expectedPayment,
                            pendingPromisedAmount: "0.00",
                            difference: "0.00",
                          },
                        });
                        window.dispatchEvent(new Event("mandi-nyay-history-change"));
                      }}
                      className="inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-[var(--mn-primary)]/30 bg-[var(--mn-soft-green)]/70 px-4 py-2 text-xs font-bold text-[var(--mn-primary)] transition-colors hover:bg-[var(--mn-soft-green)] cursor-pointer"
                    >
                      ✓ {rCopy.markFullPaid} (₹{item.breakdown.difference})
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </MobileShell>
  );
}
