import type { Locale } from "@/lib/i18n/dictionaries";
import { formatINRCompact } from "@/lib/finance/format-inr";
import type { ReconciliationBreakdown } from "@/finance/types";
import type { SaleDraft } from "@/transactions/events";
import type { VoiceMandiRateContext } from "./local-orchestrator";

export interface SanitySuggestion {
  code:
    | "KG_VS_QUINTAL_WEIGHT"
    | "KG_VS_QUINTAL_RATE"
    | "EXCESSIVE_RATE_TYPO"
    | "OVERPAYMENT_CHECK";
  message: string;
  fixLabel?: string;
  fixTranscript?: string;
}

/**
 * Deterministic ground-truth & plausibility checker.
 * Inspects ONLY present draft fields and suggests 1-tap corrections for likely ASR/input mistakes.
 */
export function checkDraftSanity(params: {
  draft: SaleDraft;
  rateCtx: VoiceMandiRateContext | null;
  breakdown: ReconciliationBreakdown | null;
  locale: Locale;
}): SanitySuggestion[] {
  const { draft, rateCtx, breakdown, locale } = params;
  const suggestions: SanitySuggestion[] = [];
  const isHi = locale === "hi";
  const isMr = locale === "mr";

  const weightVal = Number(draft.grossWeight?.value ?? 0);
  const weightUnit = draft.weightUnit?.value ?? "quintal";
  if (weightUnit === "quintal" && weightVal > 500) {
    const qtl = Number((weightVal / 100).toFixed(2));
    suggestions.push({
      code: "KG_VS_QUINTAL_WEIGHT",
      message: isHi
        ? `${weightVal} क्विंटल बहुत ज़्यादा है — क्या आपका मतलब ${weightVal} किलो (${qtl} क्विंटल) था?`
        : isMr
          ? `${weightVal} क्विंटल खूप जास्त आहे — तुम्हाला ${weightVal} किलो (${qtl} क्विंटल) म्हणायचे होते का?`
          : `${weightVal} quintals looks unusually large — did you mean ${weightVal} kg (${qtl} quintals)?`,
      fixLabel: isHi ? `${qtl} क्विंटल करें` : `Fix to ${qtl} quintals`,
      fixTranscript: `actually ${qtl} quintal`,
    });
  }

  const rateVal = Number(draft.ratePerUnit?.value ?? 0);
  const rateUnit = draft.rateUnit?.value ?? "quintal";
  if (rateUnit === "quintal" && rateVal > 0 && rateVal < 250) {
    const asQuintal = Math.round(rateVal * 100);
    const modalStr = rateCtx ? formatINRCompact(rateCtx.modalPrice) : "₹2,400";
    suggestions.push({
      code: "KG_VS_QUINTAL_RATE",
      message: isHi
        ? `₹${rateVal}/क्विंटल बहुत कम है (आज का भाव ${modalStr}/क्विंटल है) — क्या भाव ₹${asQuintal}/क्विंटल था?`
        : isMr
          ? `₹${rateVal}/क्विंटल खूप कमी आहे (आजचा दर ${modalStr} आहे) — तुम्हाला ₹${asQuintal}/क्विंटल म्हणायचे होते का?`
          : `₹${rateVal}/quintal looks too low (today's market is ${modalStr}/q) — did you mean ₹${asQuintal}/quintal?`,
      fixLabel: isHi ? `₹${asQuintal}/क्विंटल करें` : `Fix to ₹${asQuintal}/q`,
      fixTranscript: `actually rate ${asQuintal} per quintal`,
    });
  }

  if (rateCtx && rateVal > rateCtx.modalPrice * 3) {
    const suggested = Math.round(rateVal / 10);
    suggestions.push({
      code: "EXCESSIVE_RATE_TYPO",
      message: isHi
        ? `₹${rateVal.toLocaleString("en-IN")}/क्विंटल बाजार भाव से बहुत ज़्यादा है — क्या यह ₹${suggested.toLocaleString("en-IN")} था?`
        : `₹${rateVal.toLocaleString("en-IN")}/q is 3x above market rate (${formatINRCompact(rateCtx.modalPrice)}/q) — did you mean ₹${suggested.toLocaleString("en-IN")}/q?`,
      fixLabel: `Fix to ₹${suggested}/q`,
      fixTranscript: `actually rate ${suggested} per quintal`,
    });
  }

  if (breakdown && breakdown.outcome === "HIGHER_PAYMENT") {
    const exp = Number(breakdown.expectedPayment);
    const paid = Number(breakdown.totalReceived);
    if (exp > 0 && paid > exp * 1.2) {
      suggestions.push({
        code: "OVERPAYMENT_CHECK",
        message: isHi
          ? `मिले हुए पैसे (${formatINRCompact(paid)}) कुल हिसाब (${formatINRCompact(exp)}) से काफ़ी ज़्यादा हैं — कृपया वजन या दर जांच लें।`
          : `Amount received (${formatINRCompact(paid)}) is much higher than payable (${formatINRCompact(exp)}) — please verify weight or rate.`,
      });
    }
  }

  return suggestions;
}
