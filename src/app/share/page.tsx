"use client";

import React, { useState } from "react";
import Link from "next/link";
import { pdf } from "@react-pdf/renderer";
import { ArrowLeft, Copy, Check, Share2 } from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DownloadButton } from "@/components/opensource/download-button";
import { SaleReceiptPdf } from "@/reports/sale-receipt-pdf";
import { useTransactionDraft } from "@/transactions/transaction-provider";
import { useLocale } from "@/lib/i18n/locale-provider";

export default function SharePage() {
  const { t } = useLocale();
  const { reconciliation, draft } = useTransactionDraft();
  const [copied, setCopied] = useState(false);

  if (!reconciliation) {
    return (
      <MobileShell title={t.share.title}>
        <Card>
          <CardHeader>
            <CardTitle>{t.share.noDataTitle}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs text-[var(--mn-muted-text)]">
            <p>{t.share.noDataDesc}</p>
            <Link
              href="/review"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--mn-primary)] px-4 py-2 text-xs font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t.reconcile.goToReview}</span>
            </Link>
          </CardContent>
        </Card>
      </MobileShell>
    );
  }

  const cropName = draft.cropName?.value ?? "Crop Sale";
  const outcomeTitle = t.reconcile.outcomes[reconciliation.outcome].title;

  const summaryText = [
    `${t.brand.name} — ${cropName}`,
    `${t.reconcile.grossAmount}: ₹${reconciliation.grossAmount}`,
    `${t.reconcile.expectedPayment}: ₹${reconciliation.expectedPayment}`,
    `${t.reconcile.totalReceived}: ₹${reconciliation.totalReceived}`,
    `${outcomeTitle}: ₹${reconciliation.difference}`,
  ].join("\n");

  const handleDownloadPdf = async () => {
    const blob = await pdf(
      <SaleReceiptPdf
        cropName={cropName}
        generatedAt={new Date().toLocaleString("en-IN")}
        breakdown={reconciliation}
      />
    ).toBlob();

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mandi-nyay-${cropName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `Mandi Nyay — ${cropName}`,
          text: summaryText,
        });
      } catch {
        // User cancelled share
      }
    } else {
      await handleCopy();
    }
  };

  return (
    <MobileShell title={t.share.title}>
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold text-[var(--mn-dark-text)]">
            {t.share.title}
          </h1>
          <p className="text-xs text-[var(--mn-muted-text)]">
            {t.share.subtitle}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{cropName}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            <pre className="whitespace-pre-wrap rounded-xl bg-[var(--mn-background)] p-4 font-sans leading-relaxed text-[var(--mn-dark-text)]">
              {summaryText}
            </pre>
          </CardContent>
        </Card>

        <DownloadButton
          label={t.share.downloadPdf}
          loadingLabel={t.share.downloadingPdf}
          doneLabel={t.share.downloadedPdf}
          onDownload={handleDownloadPdf}
        />

        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="outline" onClick={handleCopy}>
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[var(--mn-primary)]" />
                <span>{t.share.copiedBtn}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>{t.share.copyBtn}</span>
              </>
            )}
          </Button>
          <Button variant="secondary" onClick={handleNativeShare}>
            <Share2 className="h-4 w-4" />
            <span>{t.share.shareBtn}</span>
          </Button>
        </div>

        <Link
          href="/history"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] text-xs font-semibold text-[var(--mn-dark-text)]"
        >
          {t.share.viewHistory}
        </Link>
      </div>
    </MobileShell>
  );
}
