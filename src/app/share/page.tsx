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

export default function SharePage() {
  const { reconciliation, draft } = useTransactionDraft();
  const [copied, setCopied] = useState(false);

  if (!reconciliation) {
    return (
      <MobileShell title="Save & Share">
        <Card>
          <CardHeader>
            <CardTitle>No Reconciled Sale Ready</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs text-[var(--mn-muted-text)]">
            <p>
              Calculate your crop sale hisaab first before downloading or sharing
              a PDF report.
            </p>
            <Link
              href="/review"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--mn-primary)] px-4 py-2 text-xs font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Go to Review & Confirm</span>
            </Link>
          </CardContent>
        </Card>
      </MobileShell>
    );
  }

  const cropName = draft.cropName?.value ?? "Crop Sale";

  const summaryText = [
    `Mandi Nyay Hisaab — ${cropName}`,
    `Gross: ₹${reconciliation.grossAmount}`,
    `Expected Payment: ₹${reconciliation.expectedPayment}`,
    `Received: ₹${reconciliation.totalReceived}`,
    `Difference: ₹${reconciliation.difference} (${reconciliation.outcome.replace(/_/g, " ")})`,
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
    <MobileShell title="Save & Share">
      <div className="space-y-4">
        <div>
          <h1 className="text-lg font-bold text-[var(--mn-dark-text)]">
            Save & Share Proof
          </h1>
          <p className="text-xs text-[var(--mn-muted-text)]">
            Download an official PDF hisaab report or share summary text
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{cropName}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <pre className="whitespace-pre-wrap rounded-xl bg-[var(--mn-background)] p-3 font-sans leading-relaxed text-[var(--mn-dark-text)]">
              {summaryText}
            </pre>
          </CardContent>
        </Card>

        <DownloadButton
          label="Download PDF Hisaab Report"
          loadingLabel="Generating PDF..."
          doneLabel="PDF Downloaded"
          onDownload={handleDownloadPdf}
        />

        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="outline" onClick={handleCopy}>
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[var(--mn-primary)]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy Summary</span>
              </>
            )}
          </Button>
          <Button variant="secondary" onClick={handleNativeShare}>
            <Share2 className="h-4 w-4" />
            <span>Share</span>
          </Button>
        </div>

        <Link
          href="/history"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] text-xs font-semibold text-[var(--mn-dark-text)]"
        >
          View Saved History
        </Link>
      </div>
    </MobileShell>
  );
}
