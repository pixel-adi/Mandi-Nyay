"use client";

import React from "react";
import { useLocale } from "@/lib/i18n/locale-provider";
import { cn } from "@/lib/cn";

export type ProvenanceKind = "heard" | "confirmed" | "receipt" | "calculated";

interface ProvenanceBadgeProps {
  kind: ProvenanceKind;
  className?: string;
}

const LABELS: Record<"hi" | "mr" | "en", Record<ProvenanceKind, string>> = {
  hi: {
    heard: "सुना गया",
    confirmed: "✓ पक्का",
    receipt: "पर्ची से",
    calculated: "गणना",
  },
  mr: {
    heard: "ऐकले",
    confirmed: "✓ निश्चित",
    receipt: "पावतीवरून",
    calculated: "हिशोब",
  },
  en: {
    heard: "Heard",
    confirmed: "✓ Confirmed",
    receipt: "From Receipt",
    calculated: "Calculated",
  },
};

const STYLES: Record<ProvenanceKind, string> = {
  heard: "border border-dashed border-[#C9973F] bg-transparent text-[#6E470C]",
  confirmed: "bg-[#DDEEDF] text-[#1E5A3E]",
  receipt: "bg-[#E3EEF6] text-[#1F5F8B]",
  calculated: "bg-[#F1EEE5] text-[#4F5F56]",
};

export function ProvenanceBadge({ kind, className }: ProvenanceBadgeProps) {
  const { locale } = useLocale();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg px-2 py-0.5 text-[11px] font-semibold leading-tight",
        STYLES[kind],
        className
      )}
    >
      {LABELS[locale][kind]}
    </span>
  );
}
