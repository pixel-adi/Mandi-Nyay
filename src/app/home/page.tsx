"use client";

import React from "react";
import Link from "next/link";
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
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/lib/i18n/locale-provider";
import { useLocalSales } from "@/db/use-local-sales";

export default function FarmerHomePage() {
  const { t } = useLocale();
  const savedSales = useLocalSales();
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
    <MobileShell>
      <div className="space-y-6">
        {/* Greeting */}
        <section className="space-y-1 pt-1">
          <h1 className="text-2xl font-bold leading-snug text-[var(--mn-dark-text)]">
            {t.home.greeting}
          </h1>
          <p className="text-sm text-[var(--mn-muted-text)]">{t.home.subtitle}</p>
        </section>

        {/* Primary Voice CTA — large, calm, breathable */}
        <Link
          href="/voice"
          className="block rounded-3xl bg-[var(--mn-primary)] p-6 text-white shadow-sm transition-colors hover:bg-[var(--mn-primary-hover)]"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                <Mic className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-xl font-bold leading-snug">
                {t.home.startVoiceCta}
              </h2>
              <p className="text-sm leading-relaxed text-white/85">
                {t.home.startVoiceDesc}
              </p>
            </div>
            <ArrowRight className="h-6 w-6 shrink-0 text-white/90" />
          </div>
        </Link>

        {/* Secondary Receipt CTA */}
        <Link
          href="/receipt"
          className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-4 transition-colors hover:bg-[var(--mn-soft-green)]/40"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--mn-soft-green)] text-[var(--mn-primary)]">
              <Camera className="h-6 w-6" />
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
          <ArrowRight className="h-5 w-5 shrink-0 text-[var(--mn-muted-text)]" />
        </Link>

        {/* 4 Real Mandi Use Cases */}
        <section className="space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--mn-dark-text)]">
              {t.home.casesTitle}
            </h3>
            <p className="text-xs text-[var(--mn-muted-text)]">
              {t.home.casesSubtitle}
            </p>
          </div>
          <div className="grid gap-2.5">
            {mandiCases.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-3.5 transition-colors hover:bg-[var(--mn-soft-green)]/30"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.tone}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--mn-dark-text)]">
                        {item.title}
                      </p>
                      <p className="text-xs text-[var(--mn-muted-text)]">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--mn-muted-text)]" />
                </Link>
              );
            })}
          </div>
        </section>

        {/* Live Recent Records */}
        <section className="space-y-2.5">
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
            <div className="rounded-2xl border border-dashed border-[var(--mn-border)] bg-[var(--mn-surface)]/70 p-5 text-center text-xs text-[var(--mn-muted-text)]">
              {t.home.recentEmpty}
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentTwo.map((sale) => (
                <Link key={sale.id} href="/history" className="block">
                  <Card className="hover:bg-[var(--mn-soft-green)]/20 transition-colors">
                    <CardContent className="flex items-center justify-between p-4">
                      <div>
                        <p className="text-sm font-bold text-[var(--mn-dark-text)]">
                          {sale.cropName}
                        </p>
                        <p className="text-xs text-[var(--mn-muted-text)]">
                          {t.reconcile.outcomes[sale.breakdown.outcome]?.title ??
                            sale.breakdown.outcome}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-[var(--mn-primary)]">
                        ₹{Number(sale.breakdown.expectedPayment).toLocaleString("en-IN")}
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </MobileShell>
  );
}
