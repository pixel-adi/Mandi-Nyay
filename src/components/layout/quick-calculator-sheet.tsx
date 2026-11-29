"use client";

import React, { useState } from "react";
import Decimal from "decimal.js";
import { X, Delete, Calculator } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-provider";
import { cn } from "@/lib/cn";

interface QuickCalculatorSheetProps {
  open: boolean;
  onClose: () => void;
}

type Op = "+" | "-" | "×" | "÷" | null;

function compute(aStr: string, bStr: string, op: Op): string {
  try {
    const a = new Decimal(aStr || "0");
    const b = new Decimal(bStr || "0");
    let res: Decimal;
    switch (op) {
      case "+":
        res = a.plus(b);
        break;
      case "-":
        res = a.minus(b);
        break;
      case "×":
        res = a.mul(b);
        break;
      case "÷":
        if (b.isZero()) return "0";
        res = a.div(b);
        break;
      default:
        res = b;
    }
    return res.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toString();
  } catch {
    return "0";
  }
}

export function QuickCalculatorSheet({ open, onClose }: QuickCalculatorSheetProps) {
  const { locale } = useLocale();
  const [display, setDisplay] = useState("0");
  const [prevValue, setPrevValue] = useState<string | null>(null);
  const [op, setOp] = useState<Op>(null);
  const [freshInput, setFreshInput] = useState(true);

  if (!open) return null;

  const title =
    locale === "hi"
      ? "मंडी कैलकुलेटर"
      : locale === "mr"
        ? "मंडी कॅल्क्युलेटर"
        : "Mandi Calculator";

  const pressDigit = (d: string) => {
    if (freshInput) {
      setDisplay(d === "." ? "0." : d);
      setFreshInput(false);
      return;
    }
    if (d === "." && display.includes(".")) return;
    setDisplay(display === "0" && d !== "." ? d : display + d);
  };

  const pressOp = (nextOp: Exclude<Op, null>) => {
    if (prevValue !== null && op && !freshInput) {
      const result = compute(prevValue, display, op);
      setDisplay(result);
      setPrevValue(result);
    } else {
      setPrevValue(display);
    }
    setOp(nextOp);
    setFreshInput(true);
  };

  const pressEquals = () => {
    if (prevValue === null || !op) return;
    const result = compute(prevValue, display, op);
    setDisplay(result);
    setPrevValue(null);
    setOp(null);
    setFreshInput(true);
  };

  const pressClear = () => {
    setDisplay("0");
    setPrevValue(null);
    setOp(null);
    setFreshInput(true);
  };

  const pressBackspace = () => {
    if (freshInput) return;
    setDisplay(display.length > 1 ? display.slice(0, -1) : "0");
  };

  const applyFactor = (factor: string, mode: "mul" | "div") => {
    const result = compute(display, factor, mode === "mul" ? "×" : "÷");
    setDisplay(result);
    setFreshInput(true);
  };

  const keys = [
    ["7", "8", "9", "÷"],
    ["4", "5", "6", "×"],
    ["1", "2", "3", "-"],
    ["0", ".", "=", "+"],
  ] as const;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl border-t border-[var(--mn-border)] bg-[var(--mn-surface)] p-5 pb-7 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--mn-soft-green)] text-[var(--mn-primary)]">
              <Calculator className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-[var(--mn-dark-text)]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calculator"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--mn-background)] text-[var(--mn-dark-text)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Display */}
        <div className="mb-3 rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-4 py-3 text-right">
          <p className="min-h-4 text-xs text-[var(--mn-muted-text)]">
            {prevValue !== null && op ? `${prevValue} ${op}` : ""}
          </p>
          <p
            data-testid="calc-display"
            className="truncate text-2xl font-bold tracking-tight text-[var(--mn-dark-text)]"
          >
            {display}
          </p>
        </div>

        {/* Mandi Unit Shortcuts */}
        <div className="mb-3 grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={pressClear}
            className="min-h-11 rounded-xl bg-[var(--mn-danger-soft)] text-xs font-bold text-[var(--mn-danger)] cursor-pointer"
          >
            C
          </button>
          <button
            type="button"
            onClick={pressBackspace}
            aria-label="Backspace"
            className="flex min-h-11 items-center justify-center rounded-xl bg-[var(--mn-background)] border border-[var(--mn-border)] text-[var(--mn-dark-text)] cursor-pointer"
          >
            <Delete className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => applyFactor("100", "div")}
            className="min-h-11 rounded-xl bg-[var(--mn-soft-green)] px-1 text-[11px] font-semibold text-[var(--mn-primary)] cursor-pointer"
          >
            kg→qtl
          </button>
          <button
            type="button"
            onClick={() => applyFactor("100", "mul")}
            className="min-h-11 rounded-xl bg-[var(--mn-soft-green)] px-1 text-[11px] font-semibold text-[var(--mn-primary)] cursor-pointer"
          >
            qtl→kg
          </button>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-2">
          {keys.flat().map((k) => {
            const isOp = k === "+" || k === "-" || k === "×" || k === "÷";
            const isEq = k === "=";
            return (
              <button
                key={k}
                type="button"
                onClick={() => {
                  if (isEq) pressEquals();
                  else if (isOp) pressOp(k);
                  else pressDigit(k);
                }}
                className={cn(
                  "min-h-12 rounded-2xl text-lg font-bold transition-transform active:scale-95 cursor-pointer",
                  isEq
                    ? "bg-[var(--mn-primary)] text-white"
                    : isOp
                      ? "bg-[var(--mn-warm-accent-soft)] text-[var(--mn-dark-text)]"
                      : "border border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-dark-text)] hover:bg-[var(--mn-soft-green)]/30"
                )}
              >
                {k}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
