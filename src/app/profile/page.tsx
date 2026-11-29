"use client";

import React, { useState } from "react";
import { ShieldCheck, Database, Globe, Trash2, Mic } from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n/locale-provider";
import type { Locale } from "@/lib/i18n/dictionaries";
import { clearLocalSales } from "@/db/local-history";
import { cn } from "@/lib/cn";

const LOCALES: Array<{ code: Locale; label: string }> = [
  { code: "hi", label: "हिन्दी (Hindi)" },
  { code: "mr", label: "मराठी (Marathi)" },
  { code: "en", label: "English" },
];

export default function ProfilePage() {
  const { locale, setLocale, t } = useLocale();
  const [cleared, setCleared] = useState(false);

  const handleClearLocal = () => {
    clearLocalSales();
    window.dispatchEvent(new Event("mandi-nyay-history-change"));
    setCleared(true);
    setTimeout(() => setCleared(false), 2500);
  };

  return (
    <MobileShell title={t.profile.title}>
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold text-[var(--mn-dark-text)]">
            {t.profile.title}
          </h1>
          <p className="text-xs text-[var(--mn-muted-text)]">
            {t.profile.subtitle}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Database className="h-4 w-4 text-[var(--mn-primary)]" />
              <span>{t.profile.modeTitle}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-[var(--mn-muted-text)]">
            <div className="inline-flex rounded-full bg-[var(--mn-soft-green)] px-3 py-1 font-semibold text-[var(--mn-primary)]">
              {t.profile.openBadge}
            </div>
            <p className="leading-relaxed">{t.profile.openDesc}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Globe className="h-4 w-4 text-[var(--mn-primary)]" />
              <span>{t.profile.languageTitle}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            {LOCALES.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLocale(item.code)}
                className={cn(
                  "flex min-h-11 items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer",
                  locale === item.code
                    ? "border-[var(--mn-primary)] bg-[var(--mn-soft-green)] text-[var(--mn-primary)]"
                    : "border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-dark-text)]"
                )}
              >
                <span>{item.label}</span>
                {locale === item.code && <span>{t.profile.active}</span>}
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <ShieldCheck className="h-4 w-4 text-[var(--mn-primary)]" />
              <span>{t.profile.privacyTitle}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-[var(--mn-muted-text)]">
            <div className="flex items-start gap-2">
              <Mic className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mn-primary)]" />
              <span className="leading-relaxed">{t.profile.privacyDesc}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearLocal}
              className="w-full text-[var(--mn-danger)] border-[var(--mn-danger)]/30"
            >
              <Trash2 className="h-4 w-4" />
              <span>{cleared ? t.profile.clearedBtn : t.profile.clearBtn}</span>
            </Button>
          </CardContent>
        </Card>
      </div>
    </MobileShell>
  );
}
