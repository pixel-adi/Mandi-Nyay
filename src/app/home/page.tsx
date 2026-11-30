"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mic, ArrowRight } from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { LottiePlayer } from "@/components/ui/lottie-player";
import { PaperReceiptCard } from "@/components/receipts/paper-receipt-card";
import { useLocale } from "@/lib/i18n/locale-provider";
import { useLocalSales } from "@/db/use-local-sales";
import { useTransactionDraft } from "@/transactions/transaction-provider";

export default function FarmerHomePage() {
  const router = useRouter();
  const { t, locale } = useLocale();
  const savedSales = useLocalSales();
  const { setReconciliation, dispatchEvent } = useTransactionDraft();
  const recentTwo = savedSales.slice(0, 2);

  const justSpeakTitle =
    locale === "hi"
      ? "बस बोलिए"
      : locale === "mr"
        ? "फक्त बोला"
        : "Just Speak";

  const justSpeakSub =
    locale === "hi"
      ? "कुछ चुनना नहीं है — साथी खुद समझ जाएगा"
      : locale === "mr"
        ? "काही निवडायची गरज नाही — सहाय्यक स्वतः समजेल"
        : "No forms needed — just tell us about your crop sale";

  const intentPills = [
    {
      href: "/voice",
      dot: "bg-[#245C43]",
      label:
        locale === "hi" ? "नई बिक्री" : locale === "mr" ? "नवीन विक्री" : "New Sale",
    },
    {
      href: "/history",
      dot: "bg-[#6B4E9B]",
      label:
        locale === "hi"
          ? "पुराना हिसाब"
          : locale === "mr"
            ? "जुना हिशोब"
            : "Past Records",
    },
    {
      href: "/receipt",
      dot: "bg-[#1F5F8B]",
      label:
        locale === "hi"
          ? "पर्ची जाँच"
          : locale === "mr"
            ? "पावती तपासणी"
            : "Check Receipt",
    },
    {
      href: "/review?preset=soybean-partial",
      dot: "bg-[#B7791F]",
      label:
        locale === "hi"
          ? "बाकी पैसा"
          : locale === "mr"
            ? "बाकी पैसे"
            : "Pending Due",
    },
  ];

  const promptCards = [
    {
      href: "/review?preset=wheat-shortfall",
      badge:
        locale === "hi" ? "नई बिक्री" : locale === "mr" ? "नवीन विक्री" : "New Sale",
      badgeStyle: "bg-[var(--mn-soft-green)] text-[var(--mn-primary)]",
      quote:
        locale === "hi"
          ? "“मैंने 25 क्विंटल गेहूँ 2400 के भाव बेचा”"
          : locale === "mr"
            ? "“मी 25 क्विंटल गहू 2400 दराने विकला”"
            : "“Sold 25 qtl wheat at ₹2,400/qtl”",
    },
    {
      href: "/review?preset=wheat-shortfall",
      badge:
        locale === "hi"
          ? "अंतर समझें"
          : locale === "mr"
            ? "फरक समजून घ्या"
            : "Spot Shortfall",
      badgeStyle: "bg-[var(--mn-warm-accent-soft)] text-[#6E470C]",
      quote:
        locale === "hi"
          ? "“मुझे ₹53,000 ही क्यों मिले?”"
          : locale === "mr"
            ? "“मला ₹53,000 च का मिळाले?”"
            : "“Why did I only get ₹53,000?”",
    },
    {
      href: "/receipt",
      badge:
        locale === "hi"
          ? "पर्ची मिलाएं"
          : locale === "mr"
            ? "पावती जुळवा"
            : "Receipt Check",
      badgeStyle: "bg-[#E3EEF6] text-[#1F5F8B]",
      quote:
        locale === "hi"
          ? "“मंडी की पर्ची फोटो से जांचें”"
          : locale === "mr"
            ? "“मंडी पावती फोटोने तपासा”"
            : "“Compare paper parchi by photo”",
    },
  ];

  return (
    <MobileShell>
      <div className="space-y-6">
        {/* Voice-First Hero with Subtle Neumorphic Lottie Orb */}
        <section className="flex flex-col items-center pt-2 text-center">
          <p className="text-xs font-medium text-[var(--mn-muted-text)]">
            {t.home.greeting}
          </p>

          <Link
            href="/voice"
            aria-label={t.home.startVoiceCta}
            className="mn-neu-orb mt-4 flex h-36 w-36 items-center justify-center rounded-full border border-white/80 transition-transform active:scale-95"
          >
            <LottiePlayer
              src="/lotties/voice-idle.json"
              className="h-28 w-28"
            />
          </Link>

          <h1 className="mt-5 text-2xl font-bold text-[var(--mn-dark-text)]">
            {justSpeakTitle}
          </h1>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-[var(--mn-muted-text)]">
            {justSpeakSub}
          </p>

          {/* 4 Intent Pills */}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {intentPills.map((pill) => (
              <Link
                key={pill.label}
                href={pill.href}
                className="mn-neu-pill inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--mn-border)]/70 px-3.5 py-1 text-xs font-semibold text-[var(--mn-dark-text)] transition-colors hover:bg-[var(--mn-soft-green)]/40"
              >
                <span className={`h-2 w-2 rounded-full ${pill.dot}`} />
                <span>{pill.label}</span>
              </Link>
            ))}
          </div>

          {/* Primary Voice CTA */}
          <Link
            href="/voice"
            className="mt-5 inline-flex min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-[var(--mn-primary)] px-5 py-3.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[var(--mn-primary-hover)]"
          >
            <Mic className="h-5 w-5" />
            <span>{t.home.startVoiceCta}</span>
          </Link>
        </section>

        {/* Horizontal "Try Saying" Prompt Cards */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--mn-dark-text)]">
              {locale === "hi"
                ? "ऐसे बोलकर देखें"
                : locale === "mr"
                  ? "असे बोलून पहा"
                  : "Try saying"}
            </h2>
            <Link
              href="/voice"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--mn-primary)]"
            >
              <span>
                {locale === "hi"
                  ? "बोलें"
                  : locale === "mr"
                    ? "बोला"
                    : "Speak"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1">
            {promptCards.map((card, i) => (
              <Link
                key={i}
                href={card.href}
                className="mn-neu-card flex min-w-[215px] max-w-[215px] flex-col justify-between gap-3 rounded-2xl border border-[var(--mn-border)]/80 p-3.5 transition-transform active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${card.badgeStyle}`}
                  >
                    {card.badge}
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--mn-soft-green)] text-[var(--mn-primary)]">
                    <Mic className="h-3.5 w-3.5" />
                  </span>
                </div>
                <p className="text-xs font-semibold leading-relaxed text-[var(--mn-dark-text)]">
                  {card.quote}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Recent Torn-Paper Receipts */}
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
            <div className="rounded-2xl border border-dashed border-[var(--mn-border)] bg-[var(--mn-surface)]/80 p-4 text-center text-xs text-[var(--mn-muted-text)]">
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
