"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Camera,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  FileText,
} from "lucide-react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTransactionDraft } from "@/transactions/transaction-provider";
import type { ReceiptExtractionResult } from "@/receipts/extractor";
import { compareReceiptWithDraft } from "@/receipts/comparator";
import { cn } from "@/lib/cn";

export default function ReceiptUploadPage() {
  const { draft, dispatchEvent } = useTransactionDraft();
  const [loading, setLoading] = useState(false);
  const [extraction, setExtraction] = useState<ReceiptExtractionResult | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const analyzeFile = async (file: File | null, useDemo = false) => {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      if (file) formData.append("file", file);
      if (useDemo) formData.append("demo", "true");

      const res = await fetch("/api/receipts/analyze", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        extraction?: ReceiptExtractionResult;
        error?: string;
      };
      if (!res.ok || !data.extraction) {
        setError(data.error ?? "Unable to analyze receipt.");
        return;
      }

      setExtraction(data.extraction);
      dispatchEvent({
        type: "RECEIPT_ANALYZED",
        receiptId: `rcpt_${Date.now()}`,
        detectedFieldsCount: Object.keys(data.extraction.fields).length,
        timestamp: new Date().toISOString(),
      });
    } catch {
      setError("Network error while analyzing receipt.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (file) {
      void analyzeFile(file, false);
    }
  };

  const applyReceiptField = (field: "cropName" | "grossWeight" | "ratePerUnit", value: string) => {
    dispatchEvent({
      type: "SALE_FIELD_UPDATED",
      field,
      value,
      source: "manual",
      timestamp: new Date().toISOString(),
    });
  };

  const comparisons = extraction
    ? compareReceiptWithDraft(draft, extraction.fields, extraction.confidence)
    : [];

  return (
    <MobileShell title="Receipt Check">
      <div className="space-y-4">
        <div>
          <h1 className="text-lg font-bold text-[var(--mn-dark-text)]">
            Receipt Upload & Comparison
          </h1>
          <p className="text-xs text-[var(--mn-muted-text)]">
            Upload a mandi parchi to compare against your confirmed sale
          </p>
        </div>

        {/* Upload Box */}
        <Card>
          <CardContent className="space-y-3 p-4">
            <label className="flex min-h-28 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[var(--mn-border)] bg-[var(--mn-background)] p-4 text-center hover:bg-[var(--mn-soft-green)]/30">
              <Camera className="h-7 w-7 text-[var(--mn-primary)]" />
              <span className="text-sm font-semibold text-[var(--mn-dark-text)]">
                {loading ? "Analyzing receipt..." : "Take Photo or Upload Parchi"}
              </span>
              <span className="text-[11px] text-[var(--mn-muted-text)]">
                JPG, PNG, or PDF — processed server-side
              </span>
              <input
                type="file"
                accept="image/*,.pdf"
                capture="environment"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            <Button
              type="button"
              variant="secondary"
              className="w-full"
              disabled={loading}
              onClick={() => void analyzeFile(null, true)}
            >
              <Sparkles className="h-4 w-4" />
              <span>Try Demo Mandi Receipt</span>
            </Button>
          </CardContent>
        </Card>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-[var(--mn-danger)]/30 bg-[var(--mn-danger-soft)] p-3 text-xs text-[var(--mn-danger)]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {extraction && (
          <>
            {/* Extracted Evidence Summary */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4 text-[var(--mn-primary)]" />
                    <span>Detected Receipt Text</span>
                  </CardTitle>
                  <span className="rounded-full bg-[var(--mn-soft-green)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--mn-primary)]">
                    {Math.round(extraction.confidence * 100)}% conf
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {extraction.notice && (
                  <p className="rounded-xl bg-[var(--mn-warm-accent-soft)] p-2.5 font-medium text-[var(--mn-dark-text)]">
                    {extraction.notice}
                  </p>
                )}
                <p className="rounded-xl bg-[var(--mn-background)] p-2.5 font-mono text-[11px] text-[var(--mn-muted-text)]">
                  {extraction.rawTextPreview}
                </p>
              </CardContent>
            </Card>

            {/* Side-by-side Comparison */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">
                  Receipt vs. Farmer Values
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {comparisons.length === 0 ? (
                  <p className="text-xs text-[var(--mn-muted-text)]">
                    No structured fields detected. Please enter figures in Review
                    & Confirm.
                  </p>
                ) : (
                  comparisons.map((row) => (
                    <div
                      key={row.field}
                      className={cn(
                        "rounded-xl border p-3 text-xs space-y-1.5",
                        row.status === "CONFLICT"
                          ? "border-[var(--mn-danger)]/40 bg-[var(--mn-danger-soft)]/50"
                          : "border-[var(--mn-border)] bg-[var(--mn-background)]"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[var(--mn-dark-text)]">
                          {row.label}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          {row.status === "MATCH" ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--mn-primary)]" />
                              <span className="text-[var(--mn-primary)]">
                                Matched
                              </span>
                            </>
                          ) : row.status === "CONFLICT" ? (
                            <>
                              <AlertTriangle className="h-3.5 w-3.5 text-[var(--mn-danger)]" />
                              <span className="text-[var(--mn-danger)]">
                                Conflict
                              </span>
                            </>
                          ) : (
                            <span className="text-[var(--mn-muted-text)]">
                              {row.status.replace(/_/g, " ")}
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <span className="text-[var(--mn-muted-text)]">
                            Farmer:
                          </span>{" "}
                          <strong className="text-[var(--mn-dark-text)]">
                            {row.farmerValue ?? "—"}
                          </strong>
                        </div>
                        <div>
                          <span className="text-[var(--mn-muted-text)]">
                            Receipt:
                          </span>{" "}
                          <strong className="text-[var(--mn-dark-text)]">
                            {row.receiptValue ?? "—"}
                          </strong>
                        </div>
                      </div>
                      {row.receiptValue &&
                        (row.field === "cropName" ||
                          row.field === "grossWeight" ||
                          row.field === "ratePerUnit") &&
                        row.status !== "MATCH" && (
                          <button
                            type="button"
                            onClick={() =>
                              applyReceiptField(
                                row.field as
                                  | "cropName"
                                  | "grossWeight"
                                  | "ratePerUnit",
                                row.receiptValue!
                              )
                            }
                            className="mt-1 rounded-lg bg-[var(--mn-surface)] border border-[var(--mn-border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--mn-primary)] cursor-pointer hover:bg-[var(--mn-soft-green)]"
                          >
                            Apply Receipt Value to Draft
                          </button>
                        )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Link
              href="/review"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--mn-primary)] px-4 py-3 text-sm font-semibold text-white"
            >
              <span>Continue to Review & Confirm</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        )}
      </div>
    </MobileShell>
  );
}
