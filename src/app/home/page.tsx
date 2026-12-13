"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CloudRain, MapPin, MessageSquare, Mic, TrendingDown, TrendingUp } from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { LottiePlayer } from "@/components/ui/lottie-player";
import { PaperReceiptCard } from "@/components/receipts/paper-receipt-card";
import { useLocale } from "@/lib/i18n/locale-provider";
import { useLocalSales } from "@/db/use-local-sales";
import { useVoiceAgent } from "@/voice/voice-provider";
import { useTransactionDraft } from "@/transactions/transaction-provider";
import { getRatesCopy } from "@/lib/rates/rates-i18n";
import {
  getBenchmarkRatesForMandi,
  getDefaultMandiForLocale,
  type MandiRatesResponse,
} from "@/lib/rates/mandi-rates";

export default function FarmerHomePage() {
  const router = useRouter();
  const { t, locale } = useLocale();
  const rCopy = getRatesCopy(locale);
  const savedSales = useLocalSales();
  const { savedChats } = useVoiceAgent();
  const lastChat = savedChats[0];
  const { setReconciliation, dispatchEvent } = useTransactionDraft();
  const recentTwo = savedSales.slice(0, 2);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeCard, setActiveCard] = useState(0);

  const defaultMandi = getDefaultMandiForLocale(locale);
  const [weatherAdvisory, setWeatherAdvisory] = useState<string | null>(null);
  const [ratesData, setRatesData] = useState<MandiRatesResponse>(() => ({
    mandi: defaultMandi,
    source: "benchmark",
    updatedAt: "",
    rates: getBenchmarkRatesForMandi(defaultMandi.id),
  }));

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/mandi-rates?locale=${locale}`);
        if (res.ok && active) {
          const json = (await res.json()) as MandiRatesResponse;
          setRatesData(json);
        }
      } catch {
        // Keep benchmark fallback seamlessly
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [locale]);

  useEffect(() => {
    let active = true;
    fetch(`/api/weather?lat=${ratesData.mandi.lat}&lng=${ratesData.mandi.lng}`)
      .then((r) => r.json())
      .then((w: { available?: boolean; advisory?: string }) => {
        if (active && w.available && w.advisory) {
          setWeatherAdvisory(w.advisory);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [ratesData.mandi.lat, ratesData.mandi.lng]);

  const intentPills = [
    { href: "/voice", dot: "bg-[#245C43]", label: t.home.intentNewSale },
    { href: "/history", dot: "bg-[#6B4E9B]", label: t.home.intentHistory },
    { href: "/receipt", dot: "bg-[#1F5F8B]", label: t.home.intentReceipt },
    { href: "/review?preset=soybean-partial", dot: "bg-[#B7791F]", label: t.home.intentPending },
  ];

  const promptCards = [
    {
      href: "/review?preset=wheat-shortfall",
      badge: t.home.cardSaleBadge,
      badgeStyle: "bg-[var(--mn-soft-green)] text-[var(--mn-primary)]",
      quote: t.home.cardSaleQuote,
    },
    {
      href: "/review?preset=wheat-shortfall",
      badge: t.home.cardShortfallBadge,
      badgeStyle: "bg-[var(--mn-warm-accent-soft)] text-[#6E470C]",
      quote: t.home.cardShortfallQuote,
    },
    {
      href: "/receipt",
      badge: t.home.cardReceiptBadge,
      badgeStyle: "bg-[#E3EEF6] text-[#1F5F8B]",
      quote: t.home.cardReceiptQuote,
    },
  ];

  return (
    <MobileShell>
      <div className="space-y-8">
        {/* Voice-First Hero with Subtle Neumorphic Lottie Orb */}
        <section className="flex flex-col items-center pt-3 text-center">
          <p className="text-xs font-medium text-[var(--mn-muted-text)]">
            {t.home.greeting}
          </p>

          <Link
            href="/voice?autostart=1"
            aria-label={t.home.startVoiceCta}
            className="mn-neu-orb mt-5 flex h-40 w-40 items-center justify-center rounded-full border border-white/90 transition-transform active:scale-95"
          >
            <LottiePlayer src="/lotties/voice-idle.json" className="h-32 w-32" />
          </Link>

          <h1 className="mt-6 text-2xl font-bold text-[var(--mn-dark-text)]">
            {t.home.justSpeakTitle}
          </h1>
          <p className="mt-2 max-w-xs text-xs leading-relaxed text-[var(--mn-muted-text)]">
            {t.home.justSpeakSub}
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {intentPills.map((pill) => (
              <Link
                key={pill.label}
                href={pill.href}
                className="mn-neu-pill inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--mn-border)]/70 px-4 py-1.5 text-xs font-semibold text-[var(--mn-dark-text)] transition-colors hover:bg-[var(--mn-soft-green)]/40"
              >
                <span className={`h-2 w-2 rounded-full ${pill.dot}`} />
                <span>{pill.label}</span>
              </Link>
            ))}
          </div>

          <Link
            href="/voice?autostart=1"
            className="mt-6 inline-flex min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-[var(--mn-primary)] px-5 py-3.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[var(--mn-primary-hover)]"
          >
            <Mic className="h-5 w-5" />
            <span>{t.home.startVoiceCta}</span>
          </Link>

          {lastChat && (
            <Link
              href={`/voice?chat=${encodeURIComponent(lastChat.id)}`}
              className="mt-2.5 inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--mn-primary)]/20 bg-[var(--mn-soft-green)] px-3.5 py-1.5 text-xs font-bold text-[var(--mn-primary)] hover:bg-[var(--mn-soft-green)]/80"
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {locale === "hi" ? "आगे जारी रखें: " : "Resume: "}
                {lastChat.title}
              </span>
              {lastChat.outcomeLabel && (
                <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px]">
                  {lastChat.outcomeLabel}
                </span>
              )}
            </Link>
          )}
        </section>

        {/* Horizontal "Try Saying" Prompt Cards */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--mn-dark-text)]">
              {t.home.trySayingTitle}
            </h2>
            <span className="text-xs font-medium text-[var(--mn-muted-text)]">
              {t.home.swipeHint}
            </span>
          </div>

          <div
            ref={carouselRef}
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            onScroll={() => {
              const el = carouselRef.current;
              if (!el) return;
              const idx = Math.round(el.scrollLeft / 244);
              setActiveCard(Math.min(promptCards.length - 1, Math.max(0, idx)));
            }}
            className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-1"
          >
            {promptCards.map((card, i) => (
              <Link
                key={i}
                href={card.href}
                className="mn-neu-card flex min-w-[230px] max-w-[230px] snap-start flex-col justify-between gap-3.5 rounded-2xl border border-[var(--mn-border)]/70 p-4 transition-transform active:scale-[0.98]"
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

          {/* Dotted Carousel Ticker */}
          <div
            className="flex items-center justify-center gap-1.5 pt-1"
            role="tablist"
            aria-label="Prompt card slides"
          >
            {promptCards.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={activeCard === i}
                aria-label={`Slide ${i + 1}`}
                onClick={() => {
                  carouselRef.current?.scrollTo({
                    left: i * 244,
                    behavior: "smooth",
                  });
                  setActiveCard(i);
                }}
                className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                  activeCard === i
                    ? "w-5 bg-[var(--mn-primary)]"
                    : "w-2 bg-[var(--mn-border)] hover:bg-[var(--mn-muted-text)]/50"
                }`}
              />
            ))}
          </div>
        </section>

          {/* Prominent Pastel Mandi Rates Highlight */}
          <div className="mn-tint-green rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[var(--mn-primary)] shadow-xs">
                  <MapPin className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-[var(--mn-dark-text)]">
                    {rCopy.homeStripTitle}
                  </h3>
                  <p className="truncate text-[11px] font-medium text-[var(--mn-primary)]">
                    {ratesData.mandi.name}
                  </p>
                </div>
              </div>
              <Link
                href="/rates"
                className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[var(--mn-primary)] shadow-xs transition-colors hover:bg-[var(--mn-primary)] hover:text-white"
              >
                {rCopy.viewAllRates}
              </Link>
            </div>

            <div
              className="no-scrollbar flex gap-2.5 overflow-x-auto pb-0.5"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {ratesData.rates.slice(0, 4).map((rate) => {
                const up = rate.trendDelta >= 0;
                const aboveMsp =
                  rate.mspFloor !== undefined && rate.modalPrice >= rate.mspFloor;
                return (
                  <Link
                    key={rate.commodity}
                    href={`/review?crop=${encodeURIComponent(
                      rate.displayName
                    )}&rate=${rate.modalPrice}`}
                    className="flex min-w-[145px] shrink-0 flex-col gap-1 rounded-2xl bg-white/95 p-3 shadow-xs transition-transform active:scale-[0.98]"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-xs font-bold text-[var(--mn-dark-text)]">
                        {rate.commodity}
                      </span>
                      {rate.trendDelta !== 0 && (
                        <span
                          className={`inline-flex items-center text-[10px] font-bold ${
                            up ? "text-[#1E4D36]" : "text-[#B83A2D]"
                          }`}
                        >
                          {up ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : (
                            <TrendingDown className="h-3 w-3" />
                          )}
                        </span>
                      )}
                    </div>
                    <p className="text-base font-extrabold tabular-nums text-[var(--mn-primary)]">
                      ₹{rate.modalPrice.toLocaleString("en-IN")}
                      <span className="text-[10px] font-medium text-[var(--mn-muted-text)]">
                        /q
                      </span>
                    </p>
                    {rate.mspFloor ? (
                      <span
                        className={`inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          aboveMsp
                            ? "bg-[#E7F4E4] text-[#1E4D36]"
                            : "bg-[#FEF5DC] text-[#7A5110]"
                        }`}
                      >
                        MSP ₹{rate.mspFloor.toLocaleString("en-IN")}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>

            {weatherAdvisory && (
              <div className="flex items-center gap-2 rounded-2xl bg-white/80 px-3 py-2 text-[11px] font-semibold text-[var(--mn-dark-text)]">
                <CloudRain className="h-3.5 w-3.5 shrink-0 text-[#1F5F8B]" />
                <span>{weatherAdvisory}</span>
              </div>
            )}
          </div>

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
