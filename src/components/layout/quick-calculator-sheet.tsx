"use client";

import React, { useState } from "react";
import Decimal from "decimal.js";
import { X, Delete, Calculator } from "lucide-react";
import { computeBreakEvenMandiRate } from "@/finance/engine";
import { formatINRCompact } from "@/lib/finance/format-inr";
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
  const { t, locale } = useLocale();
  const [display, setDisplay] = useState("0");
  const [prevValue, setPrevValue] = useState<string | null>(null);
  const [op, setOp] = useState<Op>(null);
  const [freshInput, setFreshInput] = useState(true);
  const [unitLabel, setUnitLabel] = useState<string>("Quintal");
  const [mode, setMode] = useState<"calc" | "breakeven">("calc");
  const [localNet, setLocalNet] = useState("50000");
  const [travelCost, setTravelCost] = useState("4000");
  const [payableQtl, setPayableQtl] = useState("24");

  if (!open) return null;

  const breakEvenRate = computeBreakEvenMandiRate({
    localTakeHome: localNet || 0,
    alternativeCosts: travelCost || 0,
    alternativePayableKg: Number(payableQtl || 0) * 100,
  });

  const title = t.calculator.title;
  const isSouth = locale === "kn" || locale === "ta" || locale === "ml";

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
    setUnitLabel("Quintal");
  };

  const pressBackspace = () => {
    if (freshInput) return;
    setDisplay(display.length > 1 ? display.slice(0, -1) : "0");
  };

  const applyFactor = (
    factor: string,
    mode: "mul" | "div",
    nextUnit: string
  ) => {
    const result = compute(display, factor, mode === "mul" ? "×" : "÷");
    setDisplay(result);
    setUnitLabel(nextUnit);
    setFreshInput(true);
  };

  const numVal = Number(display);
  const kgEquivalent =
    unitLabel === "kg"
      ? numVal
      : unitLabel === "Quintal"
        ? numVal * 100
        : unitLabel.includes("40kg")
          ? numVal * 40
          : unitLabel.includes("50kg")
            ? numVal * 50
            : unitLabel.includes("75kg")
              ? numVal * 75
              : 0;

  const conversionSummary =
    Number.isFinite(numVal) && numVal > 0
      ? unitLabel === "₹/kg"
        ? `₹${(numVal * 100).toLocaleString("en-IN")}/q • ₹${(numVal * 40).toLocaleString("en-IN")}/मन`
        : kgEquivalent > 0
          ? `${kgEquivalent.toLocaleString("en-IN")} kg • ${(kgEquivalent / 100).toFixed(2).replace(/\.00$/, "")} q • ${(kgEquivalent / 40).toFixed(1).replace(/\.0$/, "")} मन`
          : ""
      : "";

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
        className="w-full max-w-[412px] rounded-t-3xl bg-[var(--mn-surface)] p-5 pb-7 shadow-2xl"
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

        {/* Mode Toggle: Calculator vs Before-Trip Break-Even */}
        <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-2xl bg-[var(--mn-background)] p-1">
          <button
            type="button"
            onClick={() => setMode("calc")}
            className={cn(
              "rounded-xl py-1.5 text-xs font-bold cursor-pointer transition-colors",
              mode === "calc"
                ? "bg-[var(--mn-surface)] text-[var(--mn-primary)] shadow-xs"
                : "text-[var(--mn-muted-text)]"
            )}
          >
            {locale === "hi" ? "त्वरित कैलकुलेटर" : "Quick Calc"}
          </button>
          <button
            type="button"
            onClick={() => setMode("breakeven")}
            className={cn(
              "rounded-xl py-1.5 text-xs font-bold cursor-pointer transition-colors",
              mode === "breakeven"
                ? "bg-[var(--mn-surface)] text-[var(--mn-primary)] shadow-xs"
                : "text-[var(--mn-muted-text)]"
            )}
          >
            {locale === "hi" ? "यात्रा से पहले (Break-Even)" : "Before Loading"}
          </button>
        </div>

        {mode === "breakeven" ? (
          <div className="space-y-3">
            <p className="text-xs text-[var(--mn-muted-text)]">
              {locale === "hi"
                ? "गाड़ी भरने से पहले जानें: गाँव के सौदे की बराबरी के लिए मंडी में कम से कम क्या भाव चाहिए?"
                : "Minimum mandi rate needed to match your local offer after travel & charges:"}
            </p>
            <div className="grid grid-cols-3 gap-2">
              <label className="text-[11px] font-semibold text-[var(--mn-muted-text)]">
                {locale === "hi" ? "गाँव में मिल रहे (₹)" : "Local Net (₹)"}
                <input
                  type="number"
                  inputMode="decimal"
                  value={localNet}
                  onChange={(e) => setLocalNet(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-2.5 text-sm font-bold text-[var(--mn-dark-text)]"
                />
              </label>
              <label className="text-[11px] font-semibold text-[var(--mn-muted-text)]">
                {locale === "hi" ? "गाड़ी+खर्च (₹)" : "Trip Costs (₹)"}
                <input
                  type="number"
                  inputMode="decimal"
                  value={travelCost}
                  onChange={(e) => setTravelCost(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-2.5 text-sm font-bold text-[var(--mn-dark-text)]"
                />
              </label>
              <label className="text-[11px] font-semibold text-[var(--mn-muted-text)]">
                {locale === "hi" ? "बिक्री (क्विंटल)" : "Weight (Qtl)"}
                <input
                  type="number"
                  inputMode="decimal"
                  value={payableQtl}
                  onChange={(e) => setPayableQtl(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-xl border border-[var(--mn-border)] bg-[var(--mn-background)] px-2.5 text-sm font-bold text-[var(--mn-dark-text)]"
                />
              </label>
            </div>
            <div className="rounded-2xl bg-[var(--mn-soft-green)] p-4 text-center">
              <p className="text-xs font-bold text-[var(--mn-primary)]">
                {locale === "hi" ? "मंडी में कम से कम इतना भाव चाहिए:" : "Minimum Mandi Rate Needed"}
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--mn-dark-text)]">
                {breakEvenRate ? `${formatINRCompact(breakEvenRate)} / qtl` : "—"}
              </p>
            </div>
          </div>
        ) : (
          <>
        {/* Display with In-Display Unit Badge & Live Regional Equivalents */}
        <div className="mb-3 rounded-2xl bg-[var(--mn-background)] px-4 py-3 text-right">
          <p className="min-h-4 text-xs text-[var(--mn-muted-text)]">
            {prevValue !== null && op ? `${prevValue} ${op}` : ""}
          </p>
          <div className="flex items-baseline justify-end gap-2">
            <p
              data-testid="calc-display"
              className="truncate text-2xl font-bold tracking-tight tabular-nums text-[var(--mn-dark-text)]"
            >
              {display}
            </p>
            <span className="shrink-0 rounded-full bg-[var(--mn-soft-green)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--mn-primary)]">
              {unitLabel}
            </span>
          </div>
          {conversionSummary && (
            <p className="mt-1 truncate text-[11px] font-medium tabular-nums text-[var(--mn-muted-text)]">
              = {conversionSummary}
            </p>
          )}
        </div>

        {/* Standard + Regional Mandi Unit Shortcuts */}
        <div className="mb-2 grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={pressClear}
            className="min-h-10 rounded-xl bg-[var(--mn-danger-soft)] text-xs font-bold text-[var(--mn-danger)] cursor-pointer"
          >
            C
          </button>
          <button
            type="button"
            onClick={pressBackspace}
            aria-label="Backspace"
            className="flex min-h-10 items-center justify-center rounded-xl bg-[var(--mn-background)] text-[var(--mn-dark-text)] cursor-pointer"
          >
            <Delete className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => applyFactor("100", "div", "Quintal")}
            className="min-h-10 rounded-xl bg-[var(--mn-soft-green)] px-1 text-[11px] font-semibold text-[var(--mn-primary)] cursor-pointer"
          >
            kg→qtl
          </button>
          <button
            type="button"
            onClick={() => applyFactor("100", "mul", "kg")}
            className="min-h-10 rounded-xl bg-[var(--mn-soft-green)] px-1 text-[11px] font-semibold text-[var(--mn-primary)] cursor-pointer"
          >
            qtl→kg
          </button>
        </div>

        <div className="mb-3 grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() =>
              applyFactor(isSouth ? "75" : "40", "mul", isSouth ? "मूटा (75kg)" : "मन (40kg)")
            }
            className="min-h-9 rounded-xl bg-[var(--mn-warm-accent-soft)] px-1 text-[10px] font-bold text-[#6E470C] cursor-pointer"
          >
            {isSouth ? "मूटा×75" : "मन×40kg"}
          </button>
          <button
            type="button"
            onClick={() => applyFactor("50", "mul", "बोरी (50kg)")}
            className="min-h-9 rounded-xl bg-[var(--mn-warm-accent-soft)] px-1 text-[10px] font-bold text-[#6E470C] cursor-pointer"
          >
            बोरी×50kg
          </button>
          <button
            type="button"
            onClick={() => applyFactor("100", "div", "₹/kg")}
            className="min-h-9 rounded-xl bg-[var(--mn-background)] px-1 text-[10px] font-bold text-[var(--mn-dark-text)] cursor-pointer"
          >
            ₹/q→₹/kg
          </button>
          <button
            type="button"
            onClick={() => applyFactor("0.98", "mul", unitLabel)}
            className="min-h-9 rounded-xl bg-[var(--mn-background)] px-1 text-[10px] font-bold text-[var(--mn-danger)] cursor-pointer"
          >
            −2% Cut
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
          </>
        )}
      </div>
    </div>
  );
}
