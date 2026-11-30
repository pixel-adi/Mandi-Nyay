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
} from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-provider";
import { LANGUAGE_LIST } from "@/lib/i18n/dictionaries";
import { MicIndicator } from "./mic-indicator";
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
    { href: "/home", label: t.nav.home, icon: Home },
    { href: "/voice", label: t.nav.voice, icon: Mic },
    { href: "/history", label: t.nav.history, icon: History },
    { href: "/profile", label: t.nav.profile, icon: Settings },
  ];

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-[var(--mn-background)] text-[var(--mn-dark-text)]">
      {/* Top Bar */}
      <header
        className={cn(
          "fixed top-0 left-1/2 z-30 flex w-full max-w-md -translate-x-1/2 items-center justify-between gap-2 px-5 py-3.5 transition-colors",
          greenHeader
            ? "bg-[var(--mn-primary)] text-white"
            : "border-b border-[var(--mn-border)]/80 bg-[var(--mn-background)]/95 backdrop-blur-sm"
        )}
      >
        <Link href="/home" className="flex items-center gap-2.5 min-w-0">
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold",
              greenHeader
                ? "bg-white/15 text-white"
                : "bg-[var(--mn-primary)] text-white"
            )}
          >
            म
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

      {/* Main Content */}
      <main className={cn("flex-1 pt-[74px]", !hideNav && "pb-32")}>
        {greenHeader ? children : <div className="px-5 py-6">{children}</div>}
      </main>

      {/* Floating Pill Bottom Navigation */}
      {!hideNav && (
        <nav
          aria-label="Primary"
          className="fixed bottom-3 left-1/2 z-20 w-[calc(100%-24px)] max-w-[424px] -translate-x-1/2 rounded-3xl border border-[var(--mn-border)] bg-[var(--mn-surface)]/95 p-1.5 shadow-lg backdrop-blur-sm"
        >
          <ul className="grid grid-cols-4 gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1.5 text-[11px] font-medium transition-colors",
                      active
                        ? "bg-[var(--mn-primary)] font-semibold text-white shadow-xs"
                        : "text-[var(--mn-muted-text)] hover:bg-[var(--mn-soft-green)]/50"
                    )}
                  >
                    <Icon className="h-4.5 w-4.5" />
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
