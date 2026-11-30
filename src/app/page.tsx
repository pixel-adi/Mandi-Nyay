"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-provider";
import { LANGUAGE_LIST } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/button";
import { BrandSplash } from "@/components/ui/brand-splash";
import { cn } from "@/lib/cn";

export default function OnboardingPage() {
  const router = useRouter();
  const { locale, setLocale, t } = useLocale();

  const handleContinue = () => {
    try {
      window.localStorage.setItem("mandi_nyay_onboarded_v1", "1");
    } catch {
      // Ignore storage errors
    }
    router.push("/home");
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between bg-[var(--mn-background)] px-5 py-6 text-[var(--mn-dark-text)]">
      <BrandSplash />

      {/* Editorial Illustration + Brand Promise */}
      <div className="space-y-5">
        <div className="flex flex-col items-center text-center">
          <div className="relative h-44 w-full max-w-[280px] overflow-hidden rounded-3xl">
            <Image
              src="/images/onboarding-hero.jpg"
              alt="Mandi Nyay farmer illustration"
              fill
              priority
              sizes="280px"
              className="object-contain"
            />
          </div>

          <p className="mt-2 text-xs font-bold uppercase tracking-widest text-[var(--mn-primary)]">
            {t.brand.name} • {t.brand.tagline}
          </p>
          <h1 className="mt-2 text-2xl font-bold leading-snug tracking-tight text-[var(--mn-dark-text)]">
            {t.welcome.headline}
          </h1>
          <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-[var(--mn-muted-text)]">
            {t.welcome.subheadline}
          </p>
        </div>

        {/* 2-Column 7-Language Grid */}
        <section aria-labelledby="lang-heading" className="space-y-2.5">
          <h2
            id="lang-heading"
            className="text-xs font-bold uppercase tracking-wider text-[var(--mn-muted-text)]"
          >
            {t.welcome.chooseLanguage}
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {LANGUAGE_LIST.map((lang) => {
              const selected = locale === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLocale(lang.code)}
                  aria-pressed={selected}
                  className={cn(
                    "flex min-h-13 items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-all cursor-pointer",
                    selected
                      ? "border-[var(--mn-primary)] bg-[var(--mn-soft-green)] ring-2 ring-[var(--mn-primary)]/20"
                      : "mn-neu-card border-[var(--mn-border)] hover:bg-[var(--mn-soft-green)]/30"
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[var(--mn-dark-text)]">
                      {lang.native}
                    </p>
                    <p className="truncate text-[11px] text-[var(--mn-muted-text)]">
                      {lang.english}
                    </p>
                  </div>
                  {selected && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--mn-primary)] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom CTA + Subtle Mic Reassurance */}
      <div className="mt-6 space-y-3">
        <Button size="lg" className="w-full justify-between" onClick={handleContinue}>
          <span>{t.welcome.continueBtn}</span>
          <ArrowRight className="h-5 w-5" />
        </Button>

        <div className="flex items-center justify-center gap-1.5 text-center text-xs text-[var(--mn-muted-text)]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--mn-primary)]" />
          <span>{t.welcome.trustNote}</span>
        </div>
      </div>
    </div>
  );
}
