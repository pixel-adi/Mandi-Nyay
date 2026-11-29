"use client";

/**
 * Adapted from OpenSourceUI Download with States Button
 * Source: https://opensourceui.in/components/download-button
 * License: MIT License (Copyright OpenSourceUI / Bidyut Kundu)
 *
 * Adapted for Mandi Nyay PDF receipt export and sharing.
 */

import React, { useState } from "react";
import { Download, Loader2, Check } from "lucide-react";
import { cn } from "@/lib/cn";

interface DownloadButtonProps {
  label: string;
  loadingLabel?: string;
  doneLabel?: string;
  onDownload: () => Promise<void> | void;
  disabled?: boolean;
  className?: string;
}

export function DownloadButton({
  label,
  loadingLabel = "Preparing...",
  doneLabel = "Downloaded",
  onDownload,
  disabled = false,
  className,
}: DownloadButtonProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  const handleClick = async () => {
    if (status === "loading" || disabled) return;
    setStatus("loading");
    try {
      await onDownload();
      setStatus("done");
      setTimeout(() => setStatus("idle"), 2400);
    } catch {
      setStatus("idle");
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || status === "loading"}
      className={cn(
        "min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all active:translate-y-0.5 cursor-pointer disabled:opacity-50",
        status === "done"
          ? "bg-[var(--mn-primary)] text-white"
          : "bg-[var(--mn-warm-accent)] text-[var(--mn-dark-text)] hover:bg-[#d69942] shadow-xs",
        className
      )}
    >
      {status === "loading" ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>{loadingLabel}</span>
        </>
      ) : status === "done" ? (
        <>
          <Check className="h-4 w-4" />
          <span>{doneLabel}</span>
        </>
      ) : (
        <>
          <Download className="h-4 w-4" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
