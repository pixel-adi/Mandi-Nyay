"use client";

import React from "react";
import { useLocale } from "@/lib/i18n/locale-provider";
import { cn } from "@/lib/cn";

interface StepProgressProps {
  current: 1 | 2 | 3;
}

export function StepProgress({ current }: StepProgressProps) {
  const { t } = useLocale();
  const steps = [
    { id: 1, label: t.steps.speak },
    { id: 2, label: t.steps.check },
    { id: 3, label: t.steps.result },
  ] as const;

  return (
    <div
      aria-label="Progress"
      className="grid grid-cols-3 gap-2 rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-1.5"
    >
      {steps.map((s) => {
        const active = s.id === current;
        const done = s.id < current;
        return (
          <div
            key={s.id}
            className={cn(
              "rounded-xl px-2 py-1.5 text-center text-xs font-semibold transition-colors",
              active
                ? "bg-[var(--mn-primary)] text-white"
                : done
                  ? "bg-[var(--mn-soft-green)] text-[var(--mn-primary)]"
                  : "text-[var(--mn-muted-text)]"
            )}
          >
            {s.label}
          </div>
        );
      })}
    </div>
  );
}
