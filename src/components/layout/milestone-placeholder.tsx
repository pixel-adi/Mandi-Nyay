"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/lib/i18n/locale-provider";

interface MilestonePlaceholderProps {
  title: string;
  milestone: string;
  description: string;
}

export function MilestonePlaceholder({
  title,
  milestone,
  description,
}: MilestonePlaceholderProps) {
  const { t } = useLocale();

  return (
    <MobileShell title={title}>
      <Card>
        <CardHeader>
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--mn-warm-accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--mn-dark-text)]">
            <Clock className="h-3.5 w-3.5" />
            <span>{milestone}</span>
          </div>
          <CardTitle className="mt-2">{title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-xs leading-relaxed text-[var(--mn-muted-text)]">
          <p>{description}</p>
          <Link
            href="/home"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--mn-soft-green)] px-4 py-2 text-xs font-semibold text-[var(--mn-primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t.common.back}</span>
          </Link>
        </CardContent>
      </Card>
    </MobileShell>
  );
}
