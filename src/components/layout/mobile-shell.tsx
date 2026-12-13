"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Mic,
  History,
  Settings,
  Languages,
  ChevronDown,
  Calculator,
  Check,
  TrendingUp,
} from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-provider";
import { LANGUAGE_LIST } from "@/lib/i18n/dictionaries";
import { LottiePlayer } from "@/components/ui/lottie-player";
import { MicIndicator } from "./mic-indicator";
import { OfflineBanner } from "./offline-banner";
import { QuickCalculatorSheet } from "./quick-calculator-sheet";
import { cn } from "@/lib/cn";

interface MobileShellProps {
  children: React.ReactNode;
  title?: string;
  hideNav?: boolean;
  greenHeader?: boolean;
}

export function MobileShell({
  children,
  title,
  hideNav = false,
  greenHeader = false,
}: MobileShellProps) {
  const pathname = usePathname();
  const { t, locale, setLocale } = useLocale();
  const [calcOpen, setCalcOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const activeLang =
    LANGUAGE_LIST.find((l) => l.code === locale) ?? LANGUAGE_LIST[0];

  const navItems = [
    { href: "/home", label: t.nav.home, icon: Home, isCenterMic: false },
    { href: "/rates", label: locale === "hi" ? "भाव" : "Rates", icon: TrendingUp, isCenterMic: false },
    { href: "/voice", label: t.nav.voice, icon: Mic, isCenterMic: true },
    { href: "/history", label: t.nav.history, icon: History, isCenterMic: false },
    { href: "/profile", label: t.nav.profile, icon: Settings, isCenterMic: false },
  ];

  return (
    <div className="mx-auto flex min-h-full w-full flex-col bg-[var(--mn-background)] text-[var(--mn-dark-text)]">
      {/* Top Bar */}
      <header
        className={cn(
          "sticky top-0 z-30 flex w-full items-center justify-between gap-2 px-5 py-3.5 transition-colors",
          greenHeader
            ? "bg-[var(--mn-primary)] text-white"
            : "border-b border-black/[0.05] bg-[var(--mn-background)]/95 backdrop-blur-md"
        )}
      >
        <Link href="/home" className="flex items-center gap-2.5 min-w-0">
          <span
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl overflow-hidden",
              greenHeader
                ? "bg-white/95 shadow-xs"
                : "bg-[var(--mn-soft-green)]/90 shadow-xs"
            )}
          >
            <LottiePlayer
              src="/lotties/voice-idle.json"
              loop={false}
              className="h-9 w-9"
            />
          </span>
          <div className="min-w-0">
            <p
              className={cn(
                "truncate text-sm font-bold leading-tight",
                greenHeader ? "text-white" : "text-[var(--mn-dark-text)]"
              )}
            >
              {title ?? t.brand.name}
            </p>
            <p
              className={cn(
                "truncate text-[11px]",
                greenHeader ? "text-white/80" : "text-[var(--mn-muted-text)]"
              )}
            >
              {t.brand.tagline}
            </p>
          </div>
        </Link>

        <div className="relative flex items-center gap-1.5 shrink-0">
          <MicIndicator />
          <button
            type="button"
            onClick={() => setCalcOpen(true)}
            aria-label="Open Calculator"
            className={cn(
              "inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors cursor-pointer",
              greenHeader
                ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
                : "border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-primary)] hover:bg-[var(--mn-soft-green)]"
            )}
          >
            <Calculator className="h-4 w-4" />
          </button>

          {/* 7-Language Dropdown Pill */}
          <button
            type="button"
            onClick={() => setLangMenuOpen((v) => !v)}
            aria-label={t.common.changeLanguage}
            aria-expanded={langMenuOpen}
            className={cn(
              "inline-flex min-h-10 items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-semibold cursor-pointer",
              greenHeader
                ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
                : "border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-dark-text)] hover:bg-[var(--mn-soft-green)]"
            )}
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{activeLang.native}</span>
            <ChevronDown className="h-3 w-3 opacity-70" />
          </button>

          {langMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setLangMenuOpen(false)}
                aria-hidden="true"
              />
              <div
                role="menu"
                className="absolute right-0 top-12 z-40 w-44 rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-1.5 shadow-xl text-[var(--mn-dark-text)]"
              >
                {LANGUAGE_LIST.map((lang) => {
                  const active = lang.code === locale;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setLocale(lang.code);
                        setLangMenuOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium cursor-pointer",
                        active
                          ? "bg-[var(--mn-soft-green)] font-bold text-[var(--mn-primary)]"
                          : "hover:bg-[var(--mn-background)]"
                      )}
                    >
                      <span>{lang.native}</span>
                      {active && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </header>

      <OfflineBanner />

      {/* Main Content */}
      <main className={cn("flex-1", !hideNav && "pb-6")}>
        {greenHeader ? children : <div className="px-5 py-5">{children}</div>}
      </main>

      {/* Floating Pill 5-Slot Bottom Navigation */}
      {!hideNav && (
        <nav
          aria-label="Primary"
          className="sticky bottom-3 z-20 mx-3 mb-3 mt-auto rounded-3xl border border-black/[0.05] bg-[var(--mn-surface)]/95 p-1.5 shadow-[0_10px_30px_rgba(33,48,39,0.10)] backdrop-blur-md"
        >
          <ul className="grid grid-cols-5 items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              if (item.isCenterMic) {
                return (
                  <li key={item.href} className="flex justify-center">
                    <Link
                      href={item.href}
                      aria-label={item.label}
                      className={cn(
                        "flex h-12 w-12 -mt-2 items-center justify-center rounded-full shadow-md transition-transform active:scale-95",
                        active
                          ? "bg-[var(--mn-primary)] text-white ring-4 ring-[var(--mn-soft-green)]"
                          : "bg-[#65B741] text-white hover:bg-[var(--mn-primary)]"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </Link>
                  </li>
                );
              }
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-1.5 py-1.5 text-[11px] font-medium transition-colors",
                      active
                        ? "bg-[var(--mn-soft-green)] font-bold text-[var(--mn-primary)]"
                        : "text-[var(--mn-muted-text)] hover:bg-[var(--mn-soft-green)]/40"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <QuickCalculatorSheet open={calcOpen} onClose={() => setCalcOpen(false)} />
    </div>
  );
}
