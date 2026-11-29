"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Mic, History, User, Globe } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-provider";
import { MicIndicator } from "./mic-indicator";
import { cn } from "@/lib/cn";

interface MobileShellProps {
  children: React.ReactNode;
  title?: string;
  hideNav?: boolean;
}

export function MobileShell({ children, title, hideNav = false }: MobileShellProps) {
  const pathname = usePathname();
  const { t, locale, setLocale } = useLocale();

  const cycleLocale = () => {
    const order = ["hi", "mr", "en"] as const;
    const next = order[(order.indexOf(locale) + 1) % order.length];
    setLocale(next);
  };

  const navItems = [
    { href: "/home", label: t.nav.home, icon: Home },
    { href: "/voice", label: t.nav.voice, icon: Mic },
    { href: "/history", label: t.nav.history, icon: History },
    { href: "/profile", label: t.nav.profile, icon: User },
  ];

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-[var(--mn-background)] text-[var(--mn-dark-text)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-[var(--mn-border)] bg-[var(--mn-background)]/95 px-4 py-3 backdrop-blur-xs">
        <Link href="/home" className="flex items-center gap-2 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--mn-primary)] text-sm font-bold text-white">
            म
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight text-[var(--mn-dark-text)]">
              {title ?? t.brand.name}
            </p>
            <p className="truncate text-[11px] text-[var(--mn-muted-text)]">
              {t.brand.tagline}
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          <MicIndicator />
          <button
            type="button"
            onClick={cycleLocale}
            aria-label={t.common.changeLanguage}
            className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--mn-dark-text)] hover:bg-[var(--mn-soft-green)] cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[var(--mn-primary)]" />
            <span>{locale.toUpperCase()}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className={cn("flex-1 px-4 py-4", !hideNav && "pb-24")}>
        {children}
      </main>

      {/* Bottom Navigation */}
      {!hideNav && (
        <nav
          aria-label="Primary"
          className="fixed bottom-0 left-1/2 z-20 w-full max-w-md -translate-x-1/2 border-t border-[var(--mn-border)] bg-[var(--mn-surface)]/95 px-2 py-1.5 backdrop-blur-xs"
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
                      "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "bg-[var(--mn-soft-green)] font-semibold text-[var(--mn-primary)]"
                        : "text-[var(--mn-muted-text)] hover:bg-[var(--mn-soft-green)]/40"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
