"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mic,
  Camera,
  ArrowRight,
  AlertTriangle,
  Clock,
  Scale,
  FileWarning,
} from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { PaperReceiptCard } from "@/components/receipts/paper-receipt-card";
import { useLocale } from "@/lib/i18n/locale-provider";
import { useLocalSales } from "@/db/use-local-sales";
import { useTransactionDraft } from "@/transactions/transaction-provider";

export default function FarmerHomePage() {
  const router = useRouter();
  const { t } = useLocale();
  const savedSales = useLocalSales();
  const { setReconciliation, dispatchEvent } = useTransactionDraft();
  const recentTwo = savedSales.slice(0, 2);

  const mandiCases = [
    {
      href: "/review?preset=wheat-shortfall",
      title: t.home.caseShortfallTitle,
      desc: t.home.caseShortfallDesc,
      icon: AlertTriangle,
      tone: "bg-[var(--mn-warm-accent-soft)] text-[var(--mn-dark-text)]",
    },
    {
      href: "/review?preset=soybean-partial",
      title: t.home.casePartialTitle,
      desc: t.home.casePartialDesc,
      icon: Clock,
      tone: "bg-[var(--mn-soft-green)] text-[var(--mn-primary)]",
    },
    {
      href: "/review?preset=onion-netweight",
      title: t.home.caseNetWeightTitle,
      desc: t.home.caseNetWeightDesc,
      icon: Scale,
      tone: "bg-[var(--mn-soft-green)] text-[var(--mn-primary)]",
    },
    {
      href: "/receipt",
      title: t.home.caseReceiptTitle,
      desc: t.home.caseReceiptDesc,
      icon: FileWarning,
      tone: "bg-[var(--mn-warm-accent-soft)] text-[var(--mn-dark-text)]",
    },
  ];

  return (
    <MobileShell greenHeader>
      {/* Curved Deep Green Header Band */}
      <div className="rounded-b-[28px] bg-[var(--mn-primary)] px-5 pt-2 pb-12 text-white">
        <h1 className="text-2xl font-bold leading-snug">{t.home.greeting}</h1>
        <p className="mt-0.5 text-sm text-white/85">{t.home.subtitle}</p>
      </div>

      {/* Overlapping Content Canvas */}
      <div className="-mt-8 space-y-6 px-4">
        {/* Overlapping Floating Voice CTA Card */}
        <Link
          href="/voice"
          className="block rounded-3xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-5 shadow-md transition-transform active:scale-[0.99]"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--mn-primary)] text-white shadow-xs">
                <Mic className="h-7 w-7" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold leading-snug text-[var(--mn-dark-text)]">
                  {t.home.startVoiceCta}
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--mn-muted-text)]">
                  {t.home.startVoiceDesc}
                </p>
              </div>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--mn-soft-green)] text-[var(--mn-primary)]">
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>

        {/* Secondary Receipt Action Card */}
        <Link
          href="/receipt"
          className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-4 shadow-2xs transition-colors hover:bg-[var(--mn-soft-green)]/30"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--mn-warm-accent-soft)] text-[var(--mn-dark-text)]">
              <Camera className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[var(--mn-dark-text)]">
                {t.home.uploadReceiptCta}
              </p>
              <p className="text-xs text-[var(--mn-muted-text)]">
                {t.home.uploadReceiptDesc}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--mn-muted-text)]" />
        </Link>

        {/* 2x2 Visual Card Grid (Replacing Lists) */}
        <section className="space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--mn-dark-text)]">
              {t.home.casesTitle}
            </h3>
            <p className="text-xs text-[var(--mn-muted-text)]">
              {t.home.casesSubtitle}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {mandiCases.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex flex-col justify-between gap-3 rounded-3xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-4 shadow-2xs transition-colors hover:bg-[var(--mn-soft-green)]/25"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-2xl ${item.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold leading-snug text-[var(--mn-dark-text)]">
                      {item.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-[var(--mn-muted-text)]">
                      {item.desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Recent Paper Receipts */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--mn-dark-text)]">
              {t.home.recentTitle}
            </h3>
            {savedSales.length > 0 && (
              <Link
                href="/history"
                className="text-xs font-semibold text-[var(--mn-primary)] hover:underline"
              >
                {t.home.viewAll}
              </Link>
            )}
          </div>

          {recentTwo.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--mn-border)] bg-[var(--mn-surface)]/80 p-5 text-center text-xs text-[var(--mn-muted-text)]">
              {t.home.recentEmpty}
            </div>
          ) : (
            <div className="space-y-3">
              {recentTwo.map((sale) => (
                <PaperReceiptCard
                  key={sale.id}
                  compact
                  receiptId={sale.id}
                  cropName={sale.cropName}
                  createdAt={sale.createdAt}
                  weightLabel={sale.weightLabel}
                  rateLabel={sale.rateLabel}
                  breakdown={sale.breakdown}
                  onClick={() => {
                    dispatchEvent({
                      type: "SALE_FIELD_UPDATED",
                      field: "cropName",
                      value: sale.cropName,
                      source: "manual",
                      timestamp: new Date().toISOString(),
                    });
                    setReconciliation(sale.breakdown);
                    router.push("/reconcile");
                  }}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </MobileShell>
  );
}
