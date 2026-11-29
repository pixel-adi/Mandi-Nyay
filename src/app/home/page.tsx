"use client";

import React from "react";
import Link from "next/link";
import { Mic, Camera, Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/lib/i18n/locale-provider";

export default function FarmerHomePage() {
  const { t } = useLocale();

  return (
    <MobileShell>
      <div className="space-y-4">
        {/* Greeting */}
        <section className="space-y-1">
          <h1 className="text-xl font-bold text-[var(--mn-dark-text)]">
            {t.home.greeting}
          </h1>
          <p className="text-sm text-[var(--mn-muted-text)]">{t.home.subtitle}</p>
        </section>

        {/* Primary Voice CTA */}
        <Link
          href="/voice"
          className="block rounded-3xl bg-[var(--mn-primary)] p-5 text-white shadow-sm transition-colors hover:bg-[var(--mn-primary-hover)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
                <Mic className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-lg font-bold leading-snug">
                {t.home.startVoiceCta}
              </h2>
              <p className="text-xs leading-relaxed text-white/85">
                {t.home.startVoiceDesc}
              </p>
            </div>
            <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-white/90" />
          </div>
        </Link>

        {/* Secondary Receipt CTA */}
        <Link
          href="/receipt"
          className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-4 transition-colors hover:bg-[var(--mn-soft-green)]/40"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--mn-soft-green)] text-[var(--mn-primary)]">
              <Camera className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--mn-dark-text)]">
                {t.home.uploadReceiptCta}
              </p>
              <p className="truncate text-xs text-[var(--mn-muted-text)]">
                {t.home.uploadReceiptDesc}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--mn-muted-text)]" />
        </Link>

        {/* Demo Case Banner */}
        <Card className="border-[var(--mn-warm-accent)]/50 bg-[var(--mn-warm-accent-soft)]">
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div className="flex items-start gap-2.5 min-w-0">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mn-dark-text)]" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--mn-dark-text)]">
                  {t.home.demoBannerTitle}
                </p>
                <p className="mt-0.5 text-xs text-[var(--mn-muted-text)]">
                  {t.home.demoBannerDesc}
                </p>
              </div>
            </div>
            <Link
              href="/review"
              className="shrink-0 rounded-xl bg-[var(--mn-warm-accent)] px-3 py-2 text-xs font-bold text-[var(--mn-dark-text)] hover:bg-[#d69942]"
            >
              {t.home.demoBannerAction}
            </Link>
          </CardContent>
        </Card>

        {/* How it works */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{t.home.quickStepsTitle}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs text-[var(--mn-muted-text)]">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
              <span>{t.home.step1}</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
              <span>{t.home.step2}</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
              <span>{t.home.step3}</span>
            </div>
          </CardContent>
        </Card>

        {/* Recent Records */}
        <section className="space-y-2">
          <h3 className="text-sm font-semibold text-[var(--mn-dark-text)]">
            {t.home.recentTitle}
          </h3>
          <div className="rounded-2xl border border-dashed border-[var(--mn-border)] bg-[var(--mn-surface)]/70 p-4 text-center text-xs text-[var(--mn-muted-text)]">
            {t.home.recentEmpty}
          </div>
        </section>
      </div>
    </MobileShell>
  );
}
