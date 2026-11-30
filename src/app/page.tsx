"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Check, Mic, ShieldCheck, ArrowRight } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-provider";
import type { Locale } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/button";
import { BrandSplash } from "@/components/ui/brand-splash";
import { cn } from "@/lib/cn";

const LOCALES: Locale[] = ["hi", "mr", "en"];

export default function WelcomePage() {
  const router = useRouter();
  const { locale, setLocale, t } = useLocale();

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between bg-[var(--mn-background)] px-5 py-7 text-[var(--mn-dark-text)]">
      <BrandSplash />
      {/* Brand Header */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--mn-primary)] text-lg font-bold text-white shadow-xs">
              म
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">{t.brand.name}</h1>
              <p className="text-xs font-medium text-[var(--mn-primary)]">
                {t.brand.tagline}
              </p>
            </div>
          </div>

          <span className="rounded-full bg-[var(--mn-warm-accent-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--mn-dark-text)]">
            {t.welcome.trialBadge}
          </span>
        </div>

        {/* Hero Card */}
        <div className="rounded-3xl border border-[var(--mn-border)] bg-[var(--mn-soft-green)] p-5">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--mn-primary)] text-white">
            <Mic className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-bold leading-snug text-[var(--mn-dark-text)]">
            {t.welcome.headline}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--mn-muted-text)]">
            {t.welcome.subheadline}
          </p>
        </div>

        {/* Language Picker */}
        <section aria-labelledby="lang-heading" className="space-y-3">
          <h3 id="lang-heading" className="text-sm font-semibold text-[var(--mn-dark-text)]">
            {t.welcome.chooseLanguage}
          </h3>
          <div className="grid gap-2.5">
            {LOCALES.map((code) => {
              const info = t.languages[code];
              const selected = locale === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  aria-pressed={selected}
                  className={cn(
                    "flex min-h-14 w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-colors cursor-pointer",
                    selected
                      ? "border-[var(--mn-primary)] bg-[var(--mn-surface)] ring-2 ring-[var(--mn-primary)]/20"
                      : "border-[var(--mn-border)] bg-[var(--mn-surface)] hover:bg-[var(--mn-soft-green)]/40"
                  )}
                >
                  <div>
                    <p className="text-base font-bold text-[var(--mn-dark-text)]">
                      {info.native}
                    </p>
                    <p className="text-xs text-[var(--mn-muted-text)]">{info.hint}</p>
                  </div>
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full border",
                      selected
                        ? "border-[var(--mn-primary)] bg-[var(--mn-primary)] text-white"
                        : "border-[var(--mn-border)] bg-transparent"
                    )}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom CTA & Privacy Assurance */}
      <div className="mt-6 space-y-3">
        <div className="flex items-center gap-2 rounded-xl bg-[var(--mn-surface)] border border-[var(--mn-border)] px-3 py-2.5 text-xs text-[var(--mn-muted-text)]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
          <span>{t.welcome.trustNote}</span>
        </div>

        <Button
          size="lg"
          className="w-full justify-between"
          onClick={() => router.push("/home")}
        >
          <span>{t.welcome.continueBtn}</span>
          <ArrowRight className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
