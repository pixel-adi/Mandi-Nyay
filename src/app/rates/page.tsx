"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Navigation,
  Volume2,
  VolumeX,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/lib/i18n/locale-provider";
import { SPEECH_LANG_MAP } from "@/lib/i18n/speech-locale";
import { getRatesCopy } from "@/lib/rates/rates-i18n";
import {
  APMC_MANDIS,
  getBenchmarkRatesForMandi,
  getDefaultMandiForLocale,
  type MandiRatesResponse,
} from "@/lib/rates/mandi-rates";
import { useSelectedMandiId } from "@/lib/rates/selected-mandi";
import { cn } from "@/lib/cn";

export default function MandiRatesPage() {
  const { locale } = useLocale();
  const rCopy = getRatesCopy(locale);

  const defaultMandi = getDefaultMandiForLocale(locale);
  const [selectedMandiId, setSelectedMandiId] = useSelectedMandiId(defaultMandi.id);
  const [data, setData] = useState<MandiRatesResponse>(() => ({
    mandi: defaultMandi,
    source: "benchmark",
    updatedAt: "",
    rates: getBenchmarkRatesForMandi(defaultMandi.id),
  }));
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [pincode, setPincode] = useState("");
  const [pincodeNote, setPincodeNote] = useState<string | null>(null);

  const handlePincodeLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pincode.replace(/\D/g, "");
    if (clean.length !== 6) return;
    setPincodeNote(null);
    try {
      const res = await fetch(`/api/mandi-by-pincode?pincode=${clean}`);
      const json = (await res.json()) as {
        mandi?: { id: string; name: string };
        district?: string;
        error?: string;
      };
      if (res.ok && json.mandi) {
        setSelectedMandiId(json.mandi.id);
        setPincodeNote(`${json.district ?? ""} → ${json.mandi.name}`);
      } else {
        setPincodeNote(json.error ?? "Pincode not found");
      }
    } catch {
      setPincodeNote("Offline — choose mandi below");
    }
  };

  useEffect(() => {
    let active = true;
    const loadRates = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/mandi-rates?mandi=${encodeURIComponent(selectedMandiId)}&locale=${locale}`
        );
        if (res.ok && active) {
          const json = (await res.json()) as MandiRatesResponse;
          setData(json);
        }
      } catch {
        // Retain benchmark rates seamlessly
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadRates();
    return () => {
      active = false;
    };
  }, [selectedMandiId, locale]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleDetectNearest = () => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch(
            `/api/mandi-rates?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}&locale=${locale}`
          );
          if (res.ok) {
            const json = (await res.json()) as MandiRatesResponse;
            setSelectedMandiId(json.mandi.id);
            setData(json);
          }
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
      },
      { timeout: 6000 }
    );
  };

  const handleSpeakRates = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const topThree = data.rates
      .slice(0, 3)
      .map(
        (r) =>
          `${r.commodity}: ₹${r.modalPrice.toLocaleString("en-IN")} per ${r.unit}`
      )
      .join(". ");
    const msg = `${data.mandi.name}. ${topThree}`;

    const utterance = new SpeechSynthesisUtterance(msg);
    utterance.lang = SPEECH_LANG_MAP[locale] ?? "hi-IN";
    utterance.rate = 0.92;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <MobileShell title={rCopy.ratesTitle}>
      <div className="space-y-6">
        {/* Location & Source Header */}
        <section className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h1 className="text-xl font-bold text-[var(--mn-dark-text)]">
                {rCopy.ratesTitle}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[var(--mn-muted-text)]">
                {rCopy.ratesSubtitle}
              </p>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide",
                data.source === "live_agmarknet"
                  ? "bg-[var(--mn-soft-green)] text-[var(--mn-primary)]"
                  : "bg-[var(--mn-warm-accent-soft)] text-[#6E470C]"
              )}
            >
              {data.source === "live_agmarknet"
                ? rCopy.liveBadge
                : rCopy.benchmarkBadge}
            </span>
          </div>

          {/* Active Mandi + GPS Detect + Speak */}
          <div className="mn-neu-card rounded-2xl border border-[var(--mn-border)]/80 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--mn-soft-green)] text-[var(--mn-primary)]">
                  <MapPin className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[var(--mn-dark-text)]">
                    {data.mandi.name}
                  </p>
                  <p className="truncate text-[11px] text-[var(--mn-muted-text)]">
                    {data.mandi.district}, {data.mandi.state}
                    {typeof data.distanceKm === "number"
                      ? ` • ${data.distanceKm} km`
                      : ""}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDetectNearest}
                disabled={locating}
                className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--mn-primary)]/30 bg-[var(--mn-soft-green)]/70 px-3 py-1.5 text-xs font-bold text-[var(--mn-primary)] transition-colors hover:bg-[var(--mn-soft-green)] cursor-pointer disabled:opacity-60"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>{locating ? rCopy.detecting : rCopy.detectGps}</span>
              </button>
            </div>

            <form onSubmit={handlePincodeLookup} className="flex items-center gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder={locale === "hi" ? "पिनकोड से मंडी खोजें (जैसे 452001)" : "Find mandi by 6-digit pincode"}
                className="min-h-9 flex-1 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-3 text-xs text-[var(--mn-dark-text)] placeholder:text-[var(--mn-muted-text)]"
              />
              <button
                type="submit"
                className="min-h-9 rounded-xl bg-[var(--mn-soft-green)] px-3 text-xs font-bold text-[var(--mn-primary)] cursor-pointer"
              >
                {locale === "hi" ? "खोजें" : "Go"}
              </button>
            </form>
            {pincodeNote && (
              <p className="text-[11px] font-semibold text-[var(--mn-primary)]">{pincodeNote}</p>
            )}

            <button
              type="button"
              onClick={handleSpeakRates}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--mn-primary)] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[var(--mn-primary-hover)] cursor-pointer"
            >
              {speaking ? (
                <>
                  <VolumeX className="h-4 w-4" />
                  <span>{rCopy.stopSpeaking}</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4" />
                  <span>{rCopy.hearRates}</span>
                </>
              )}
            </button>
          </div>

          {/* Regional Mandi Selector Chips */}
          <div
            className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {APMC_MANDIS.map((m) => {
              const active = m.id === data.mandi.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMandiId(m.id)}
                  className={cn(
                    "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                    active
                      ? "border-[var(--mn-primary)] bg-[var(--mn-primary)] text-white"
                      : "border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-dark-text)] hover:bg-[var(--mn-soft-green)]/40"
                  )}
                >
                  {m.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* Crop Rate Cards */}
        <section className="space-y-3.5">
          {loading && (
            <p className="text-xs font-medium text-[var(--mn-muted-text)]">
              Updating rates...
            </p>
          )}
          {data.rates.map((rate) => {
            const up = rate.trendDelta >= 0;
            const aboveMsp =
              rate.mspFloor !== undefined && rate.modalPrice >= rate.mspFloor;

            return (
              <Card
                key={`${rate.commodity}-${rate.variety}`}
                className="mn-neu-card border border-[var(--mn-border)]/80"
              >
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-[var(--mn-dark-text)]">
                        {rate.displayName}
                      </h2>
                      <p className="text-xs text-[var(--mn-muted-text)]">
                        {rate.variety} • {rate.arrivalDate}
                      </p>
                    </div>
                    {rate.trendDelta !== 0 && (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums",
                          up
                            ? "bg-[var(--mn-soft-green)] text-[var(--mn-primary)]"
                            : "bg-[var(--mn-danger-soft)] text-[var(--mn-danger)]"
                        )}
                      >
                        {up ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {up ? "+" : ""}₹{rate.trendDelta}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-xl bg-[var(--mn-background)] p-3">
                    <div>
                      <p className="text-[11px] font-medium text-[var(--mn-muted-text)]">
                        {rCopy.modalLabel}
                      </p>
                      <p className="text-lg font-bold tabular-nums text-[var(--mn-primary)]">
                        ₹{rate.modalPrice.toLocaleString("en-IN")}
                        <span className="text-xs font-medium text-[var(--mn-muted-text)]">
                          /{rate.unit}
                        </span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-[var(--mn-muted-text)]">
                        {rCopy.rangeLabel}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold tabular-nums text-[var(--mn-dark-text)]">
                        ₹{rate.minPrice.toLocaleString("en-IN")} – ₹
                        {rate.maxPrice.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    {rate.mspFloor ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums",
                          aboveMsp
                            ? "bg-[var(--mn-soft-green)] text-[var(--mn-primary)]"
                            : "bg-[var(--mn-warm-accent-soft)] text-[#6E470C]"
                        )}
                      >
                        <ShieldCheck className="h-3 w-3" />
                        {rCopy.mspLabel}: ₹{rate.mspFloor.toLocaleString("en-IN")}
                      </span>
                    ) : (
                      <span />
                    )}

                    <Link
                      href={`/review?crop=${encodeURIComponent(
                        rate.displayName
                      )}&rate=${rate.modalPrice}`}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[var(--mn-soft-green)] px-3 py-1.5 text-xs font-bold text-[var(--mn-primary)] transition-colors hover:bg-[var(--mn-primary)] hover:text-white"
                    >
                      <span>{rCopy.useThisRate}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </section>
      </div>
    </MobileShell>
  );
}
