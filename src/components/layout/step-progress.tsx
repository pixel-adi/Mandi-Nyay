"use client";

import React from "react";
import { Check } from "lucide-react";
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
      className="rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-surface)] px-4 py-3 shadow-2xs"
    >
      <div className="flex items-center justify-between gap-2">
        {steps.map((s, idx) => {
          const active = s.id === current;
          const done = s.id < current;
          return (
            <React.Fragment key={s.id}>
              <div className="flex flex-col items-center gap-1 min-w-0">
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition-colors",
                    active
                      ? "bg-[var(--mn-primary)] text-white ring-4 ring-[var(--mn-soft-green)]"
                      : done
                        ? "bg-[var(--mn-primary)] text-white"
                        : "border border-[var(--mn-border)] bg-[var(--mn-background)] text-[var(--mn-muted-text)]"
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : s.id}
                </span>
                <span
                  className={cn(
                    "truncate text-[11px] font-semibold",
                    active || done
                      ? "text-[var(--mn-primary)]"
                      : "text-[var(--mn-muted-text)]"
                  )}
                >
                  {s.label.replace(/^\d+\.\s*/, "")}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={cn(
                    "h-0.5 flex-1 rounded-full mb-4",
                    done ? "bg-[var(--mn-primary)]" : "bg-[var(--mn-border)]"
                  )}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
