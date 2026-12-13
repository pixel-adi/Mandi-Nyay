import { convertMandiUnit, reconcileSale } from "@/finance/engine";
import type { ApmcAlert } from "@/finance/types";
import { formatINRCompact } from "@/lib/finance/format-inr";
import { isSupportedLocale, type Locale } from "@/lib/i18n/dictionaries";
import {
  findMandiById,
  getDefaultMandiForLocale,
  matchBenchmarkRateForCrop,
} from "@/lib/rates/mandi-rates";
import type { SaleDraft, TransactionEvent } from "@/transactions/events";
import { applyTransactionEvent, createEmptyDraft } from "@/transactions/reducer";
import {
  detectVoiceIntent,
  extractEventsFromTranscript,
  extractUnitConversionQuery,
  type VoiceActionIntent,
} from "@/voice/event-extractor";
import { checkDraftSanity, type SanitySuggestion } from "@/voice/sanity-checker";

export type ReconciliationBreakdown = ReturnType<typeof reconcileSale>;

export interface VoiceMandiRateContext {
  mandiName: string;
  commodity: string;
  modalPrice: number;
  mspFloor?: number;
  source: "live_agmarknet" | "benchmark";
  userRate?: number;
  rateDeltaVsModal?: number;
  belowMsp?: boolean;
  mspGapPerQuintal?: number;
}

export interface VoiceUnitConversionResult {
  value: string;
  fromUnit: string;
  toUnit: string;
  convertedValue: string;
  kgEquivalent: string;
}

export interface LocalVoiceOrchestrationResult {
  events: TransactionEvent[];
  nextDraft: SaleDraft;
  detectedIntent: VoiceActionIntent;
  detectedLocale: Locale;
  liveBreakdown: ReconciliationBreakdown | null;
  mandiRateContext: VoiceMandiRateContext | null;
  unitConversion: VoiceUnitConversionResult | null;
  apmcAlerts: ApmcAlert[];
  sanityWarnings: SanitySuggestion[];
  buyerQuestion?: string;
  shouldPromptReceiptPhoto: boolean;
  weightCutPct: number;
  assistantReply: string;
  announceRate: boolean;
}

const LOCALE_COPY: Record<
  Locale,
  {
    askMissingRatePay: (crop: string) => string;
    askDetails: string;
    promptPhoto: string;
    rateLine: (mandi: string, crop: string, modal: string) => string;
    belowMspLine: (gap: string, msp: string) => string;
    breakdownLine: (exp: string, paid: string, diff: string) => string;
    matchedLine: (exp: string, paid: string) => string;
    conversionLine: (val: string, from: string, conv: string, to: string) => string;
  }
> = {
  hi: {
    askMissingRatePay: (crop) => `${crop} का वजन नोट हो गया। कृपया भाव और कितने पैसे मिले बताएं।`,
    askDetails: "कृपया फसल, वजन, भाव और मिले हुए पैसे बताएं।",
    promptPhoto: "पक्का करने के लिए नीचे कैमरा बटन से पर्ची की फ़ोटो डाल दें।",
    rateLine: (m, c, p) => `${m} में ${c} आज ${p}/क्विंटल चल रहा है।`,
    belowMspLine: (g, msp) => `जानकारी: आपका भाव सरकारी MSP बेंचमार्क (${msp}/क्विंटल) से ${g} कम है — बेचने से पहले नज़दीकी PACS/सरकारी केंद्र पर टोकन व खरीद जांच लें।`,
    breakdownLine: (e, p, d) => `आपके ${e} बनते हैं और ${p} मिले — अभी ${d} बाकी हैं।`,
    matchedLine: (e, p) => `हिसाब सही है: ${e} बनते थे और ${p} पूरे मिल गए।`,
    conversionLine: (v, f, c, t) => `${v} ${f} बराबर ${c} ${t} होते हैं।`,
  },
  mr: {
    askMissingRatePay: (crop) => `${crop} चे वजन नोंदवले आहे. कृपया दर आणि मिळालेली रक्कम सांगा.`,
    askDetails: "कृपया पीक, वजन, दर आणि मिळालेले पैसे सांगा.",
    promptPhoto: "खात्री करण्यासाठी खालील कॅमेरा बटणाने पावतीचा फोटो अपलोड करा.",
    rateLine: (m, c, p) => `${m} मध्ये ${c} आज ${p}/क्विंटल आहे.`,
    belowMspLine: (g, msp) => `माहिती: तुमचा दर सरकारी MSP बेंचमार्क (${msp}) पेक्षा ${g} कमी आहे — जवळच्या सरकारी केंद्रावर खरेदी व टोकन तपासा.`,
    breakdownLine: (e, p, d) => `तुमचे ${e} होतात आणि ${p} मिळाले — अजून ${d} बाकी आहेत.`,
    matchedLine: (e, p) => `हिशोब बरोबर आहे: ${e} पैकी ${p} पूर्ण मिळाले.`,
    conversionLine: (v, f, c, t) => `${v} ${f} म्हणजे ${c} ${t} होतात.`,
  },
  kn: {
    askMissingRatePay: (crop) => `${crop} ತೂಕ ದಾಖಲಾಗಿದೆ. ದಯವಿಟ್ಟು ದರ ಮತ್ತು ಸಿಕ್ಕ ಹಣವನ್ನು ತಿಳಿಸಿ.`,
    askDetails: "ದಯವಿಟ್ಟು ಬೆಳೆ, ತೂಕ, ದರ ಮತ್ತು ಸಿಕ್ಕ ಹಣವನ್ನು ತಿಳಿಸಿ.",
    promptPhoto: "ಖಚಿತಪಡಿಸಲು ಕೆಳಗಿನ ಕ್ಯಾಮೆರಾ ಬಟನ್ ಒತ್ತಿ ರಶೀದಿ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
    rateLine: (m, c, p) => `${m} ಮಂಡಿಯಲ್ಲಿ ${c} ಇಂದು ಕ್ವಿಂಟಲ್‌ಗೆ ${p} ಇದೆ.`,
    belowMspLine: (g, msp) => `ಎಚ್ಚರಿಕೆ: ನಿಮ್ಮ ದರ ಸರ್ಕಾರಿ MSP (${msp}) ಗಿಂತ ${g} ಕಡಿಮೆ ಇದೆ.`,
    breakdownLine: (e, p, d) => `ಒಟ್ಟು ${e} ಆಗಬೇಕಿತ್ತು, ${p} ಸಿಕ್ಕಿದೆ — ಇನ್ನೂ ${d} ಬಾಕಿ ಇದೆ.`,
    matchedLine: (e, p) => `ಲೆಕ್ಕ ಸರಿಯಾಗಿದೆ: ${e} ರಲ್ಲಿ ${p} ಪೂರ್ತಿ ಸಿಕ್ಕಿದೆ.`,
    conversionLine: (v, f, c, t) => `${v} ${f} ಎಂದರೆ ${c} ${t} ಆಗುತ್ತದೆ.`,
  },
  ta: {
    askMissingRatePay: (crop) => `${crop} எடை பதிவு செய்யப்பட்டது. விலை மற்றும் பெற்ற தொகையைக் கூறவும்.`,
    askDetails: "பயிர், எடை, விலை மற்றும் பெற்ற தொகையைக் கூறவும்.",
    promptPhoto: "உறுதிப்படுத்த கீழே உள்ள கேமரா பொத்தானை அழுத்தி ரசீது புகைப்படத்தை பதிவேற்றவும்.",
    rateLine: (m, c, p) => `${m} சந்தையில் ${c} இன்று குவிண்டாலுக்கு ${p} உள்ளது.`,
    belowMspLine: (g, msp) => `எச்சரிக்கை: உங்கள் விலை அரசு MSP (${msp}) ஐ விட ${g} குறைவு.`,
    breakdownLine: (e, p, d) => `மொத்தம் ${e} வர வேண்டும், ${p} கிடைத்தது — இன்னும் ${d} பாக்கி உள்ளது.`,
    matchedLine: (e) => `கணக்கு சரியாக உள்ளது: ${e} முழுமையாகக் கிடைத்தது.`,
    conversionLine: (v, f, c, t) => `${v} ${f} என்பது ${c} ${t} ஆகும்.`,
  },
  ml: {
    askMissingRatePay: (crop) => `${crop} തൂക്കം രേഖപ്പെടുത്തി. വിലയും ലഭിച്ച തുകയും പറയുക.`,
    askDetails: "ദയവായി വിള, തൂക്കം, വില, ലഭിച്ച തുക എന്നിവ പറയുക.",
    promptPhoto: "ഉറപ്പിക്കാൻ താഴെയുള്ള ക്യാമറ ബട്ടൺ വഴി രസീത് ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക.",
    rateLine: (m, c, p) => `${m} മണ്ഡിയിൽ ${c} ഇന്ന് ക്വിന്റലിന് ${p} ആണ്.`,
    belowMspLine: (g, msp) => `മുന്നറിയിപ്പ്: നിങ്ങളുടെ വില സർക്കാർ MSP (${msp}) നേക്കാൾ ${g} കുറവാണ്.`,
    breakdownLine: (e, p, d) => `ആകെ ${e} കിട്ടണം, ${p} ലഭിച്ചു — ഇനി ${d} ബാക്കിയുണ്ട്.`,
    matchedLine: (e) => `കണക്ക് കൃത്യമാണ്: ${e} പൂർണ്ണമായി ലഭിച്ചു.`,
    conversionLine: (v, f, c, t) => `${v} ${f} എന്നത് ${c} ${t} ആണ്.`,
  },
  bn: {
    askMissingRatePay: (crop) => `${crop} এর ওজন লেখা হয়েছে। দয়া করে দর এবং কত টাকা পেয়েছেন বলুন।`,
    askDetails: "দয়া করে ফসল, ওজন, দর এবং কত টাকা পেয়েছেন বলুন।",
    promptPhoto: "নিশ্চিত করতে নিচের ক্যামেরা বোতামে টিপে রসিদের ছবি আপলোড করুন।",
    rateLine: (m, c, p) => `${m} মান্ডিতে আজ ${c} কুইন্টাল প্রতি ${p} চলছে।`,
    belowMspLine: (g, msp) => `সতর্কতা: আপনার দর সরকারি MSP (${msp}) থেকে ${g} কম।`,
    breakdownLine: (e, p, d) => `আপনার ${e} প্রাপ্য, পেয়েছেন ${p} — এখনও ${d} বাকি আছে।`,
    matchedLine: (e, p) => `হিসাব ঠিক আছে: ${e} এর মধ্যে ${p} পুরোপুরি মিলেছে।`,
    conversionLine: (v, f, c, t) => `${v} ${f} সমান ${c} ${t}।`,
  },
  en: {
    askMissingRatePay: (crop) => `Got ${crop} weight. What rate per quintal and how much did you receive?`,
    askDetails: "Please tell me your crop, weight, rate, and amount received.",
    promptPhoto: "Tap the camera button below to upload your parchi for proof.",
    rateLine: (m, c, p) => `${m} ${c} is ${p}/q today.`,
    belowMspLine: (g, msp) => `Benchmark note: your offer is ${g}/q below the MSP reference (${msp}) — check PACS/govt centre availability before travelling.`,
    breakdownLine: (e, p, d) => `Payable is ${e}, received ${p} — ${d} is still due.`,
    matchedLine: (e, p) => `Hisaab matches cleanly: ${e} payable and ${p} received.`,
    conversionLine: (v, f, c, t) => `${v} ${f} equals ${c} ${t}.`,
  },
};

export function detectSpokenLocale(transcript: string, fallback: Locale): Locale {
  if (/[\u0C80-\u0CFF]/.test(transcript)) return "kn";
  if (/[\u0B80-\u0BFF]/.test(transcript)) return "ta";
  if (/[\u0D00-\u0D7F]/.test(transcript)) return "ml";
  if (/[\u0980-\u09FF]/.test(transcript)) return "bn";
  if (/[\u0900-\u097F]/.test(transcript)) return fallback === "mr" ? "mr" : "hi";
  const hasHinglish = /\b(gehu|becha|mile|mila|bhav|kilo|kadta|bhada|hammali|hisaab|kitna|baaki|mann|bori)\b/i.test(
    transcript
  );
  if (!hasHinglish && /^[a-zA-Z0-9\s.,₹%?'"!-]+$/.test(transcript.trim())) {
    return "en";
  }
  return fallback;
}

export function buildVoiceAssistantReply(params: {
  locale: Locale;
  breakdown: ReconciliationBreakdown | null;
  rateCtx: VoiceMandiRateContext | null;
  announceRate: boolean;
  shouldPromptPhoto: boolean;
  unitConversion: VoiceUnitConversionResult | null;
  partialCropName?: string;
  hasWeight?: boolean;
  hasRate?: boolean;
  hasPayment?: boolean;
  sanityWarnings?: SanitySuggestion[];
  isBreakEvenQuery?: boolean;
}): string {
  const copy = LOCALE_COPY[params.locale] ?? LOCALE_COPY.en;
  const parts: string[] = [];

  if (params.unitConversion) {
    parts.push(
      copy.conversionLine(
        params.unitConversion.value,
        params.unitConversion.fromUnit,
        params.unitConversion.convertedValue,
        params.unitConversion.toUnit
      )
    );
  }

  if (params.rateCtx && params.announceRate) {
    parts.push(
      copy.rateLine(
        params.rateCtx.mandiName,
        params.rateCtx.commodity,
        formatINRCompact(params.rateCtx.modalPrice)
      )
    );
  }

  if (
    params.rateCtx?.belowMsp &&
    params.rateCtx.mspFloor &&
    params.rateCtx.mspGapPerQuintal
  ) {
    parts.push(
      copy.belowMspLine(
        formatINRCompact(params.rateCtx.mspGapPerQuintal),
        formatINRCompact(params.rateCtx.mspFloor)
      )
    );
  }

  if (params.breakdown) {
    const exp = formatINRCompact(params.breakdown.expectedPayment);
    const paid = formatINRCompact(params.breakdown.totalReceived);
    const diff = formatINRCompact(params.breakdown.difference);

    if (params.breakdown.isNegativeSettlement && params.breakdown.netSettlementAmount) {
      const owed = formatINRCompact(Math.abs(Number(params.breakdown.netSettlementAmount)));
      parts.push(
        params.locale === "hi"
          ? `खर्च कुल बिक्री से ${owed} ज़्यादा हैं — इस सौदे में आपको ${owed} देने पड़ेंगे।`
          : `Selling charges exceed the gross sale by ${owed} — you would owe ${owed}.`
      );
    } else if (params.hasPayment === false) {
      parts.push(
        params.locale === "hi"
          ? `कुल ${exp} बनते हैं। आपको कितने पैसे मिले?`
          : params.locale === "mr"
            ? `एकूण ${exp} होतात. तुम्हाला किती पैसे मिळाले?`
            : `Total comes to ${exp}. How much did the buyer pay you?`
      );
    } else if (params.breakdown.outcome === "MATCHED") {
      parts.push(copy.matchedLine(exp, paid));
    } else if (params.breakdown.outcome !== "MISSING_INFORMATION") {
      parts.push(copy.breakdownLine(exp, paid, diff));
    }

    if (params.breakdown.apmcAlerts && params.breakdown.apmcAlerts.length > 0) {
      parts.push(params.breakdown.apmcAlerts[0].message);
    }
  } else if (params.partialCropName && !params.unitConversion) {
    const cleanCrop = params.partialCropName.split("(")[0].trim();
    if (params.hasWeight && !params.hasRate) {
      parts.push(
        params.locale === "hi"
          ? `${cleanCrop} का वजन नोट हो गया। किस भाव से बेचा और कितने पैसे मिले?`
          : `Got ${cleanCrop} weight. What rate per quintal and how much did you receive?`
      );
    } else if (!params.hasWeight && params.hasRate) {
      parts.push(
        params.locale === "hi"
          ? `${cleanCrop} का भाव नोट हो गया। कितना वजन बेचा और कितने पैसे मिले?`
          : `Got ${cleanCrop} rate. How many quintals did you sell and how much was paid?`
      );
    } else {
      parts.push(copy.askMissingRatePay(cleanCrop));
    }
  }

  if (params.sanityWarnings && params.sanityWarnings.length > 0) {
    parts.push(params.sanityWarnings[0].message);
  }

  if (params.isBreakEvenQuery) {
    parts.push(
      params.locale === "hi"
        ? "ऊपर कैलकुलेटर बटन में 'यात्रा से पहले (Break-Even)' खोलकर गाँव के भाव और गाड़ी खर्च से मंडी का न्यूनतम भाव तुरंत जांचें।"
        : "Tap the Calculator icon at the top and choose 'Before Loading' to check the exact minimum mandi rate after trip costs."
    );
  }

  if (params.shouldPromptPhoto) {
    parts.push(copy.promptPhoto);
  }

  return parts.join(" ") || copy.askDetails;
}

export function applyMspComparison(
  rateCtx: VoiceMandiRateContext,
  draft: SaleDraft
): VoiceMandiRateContext {
  if (!draft.ratePerUnit?.value) return rateCtx;
  const userRateRaw = Number(draft.ratePerUnit.value);
  const rateUnit = draft.rateUnit?.value ?? "quintal";
  const normalizedQuintalRate =
    rateUnit === "kg"
      ? userRateRaw * 100
      : rateUnit === "tonne"
        ? userRateRaw / 10
        : userRateRaw;

  if (!Number.isFinite(normalizedQuintalRate) || normalizedQuintalRate <= 0) {
    return rateCtx;
  }

  const next: VoiceMandiRateContext = {
    ...rateCtx,
    userRate: normalizedQuintalRate,
    rateDeltaVsModal: normalizedQuintalRate - rateCtx.modalPrice,
  };
  if (next.mspFloor && normalizedQuintalRate < next.mspFloor) {
    next.belowMsp = true;
    next.mspGapPerQuintal = next.mspFloor - normalizedQuintalRate;
  }
  return next;
}

/**
 * Pure TypeScript offline voice orchestrator (runs identically on client & server).
 */
export function runLocalVoiceOrchestration(params: {
  transcript: string;
  locale?: string;
  mandiId?: string;
  draft?: SaleDraft;
}): LocalVoiceOrchestrationResult {
  const baseLocale: Locale =
    params.locale && isSupportedLocale(params.locale) ? params.locale : "hi";
  const locale = detectSpokenLocale(params.transcript, baseLocale);

  let nextDraft: SaleDraft = params.draft ?? createEmptyDraft();
  const events = extractEventsFromTranscript(params.transcript, nextDraft);
  const detectedIntent = detectVoiceIntent(params.transcript);

  const newCropEvent = events.find(
    (ev) => ev.type === "SALE_FIELD_UPDATED" && ev.field === "cropName"
  );
  if (
    newCropEvent &&
    "value" in newCropEvent &&
    nextDraft.cropName?.value &&
    newCropEvent.value !== nextDraft.cropName.value
  ) {
    nextDraft = createEmptyDraft();
  }

  for (const ev of events) {
    nextDraft = applyTransactionEvent(nextDraft, ev);
  }

  const convQuery = extractUnitConversionQuery(params.transcript);
  let unitConversion: VoiceUnitConversionResult | null = null;
  if (convQuery) {
    unitConversion = {
      value: convQuery.value,
      fromUnit: convQuery.fromUnit,
      toUnit: convQuery.toUnit,
      convertedValue: convertMandiUnit(
        convQuery.value,
        convQuery.fromUnit,
        convQuery.toUnit
      ),
      kgEquivalent: convertMandiUnit(convQuery.value, convQuery.fromUnit, "kg"),
    };
  }

  let liveBreakdown: ReconciliationBreakdown | null = null;
  if (nextDraft.grossWeight?.value && nextDraft.ratePerUnit?.value) {
    liveBreakdown = reconcileSale({
      items: [
        {
          cropName: nextDraft.cropName?.value ?? "Crop Sale",
          grossWeight: nextDraft.grossWeight.value,
          weightUnit: nextDraft.weightUnit?.value ?? "quintal",
          ratePerUnit: nextDraft.ratePerUnit.value,
          rateUnit: nextDraft.rateUnit?.value ?? "quintal",
        },
      ],
      deductions: nextDraft.deductions
        .filter((d) => Number(d.amountOrQty) > 0)
        .map((d) => ({
          id: d.id,
          label: d.label,
          kind: d.kind,
          amountOrQty: d.amountOrQty,
          unit: d.unit,
        })),
      payments: nextDraft.payments
        .filter((p) => Number(p.amount) >= 0)
        .map((p) => ({
          id: p.id,
          amount: p.amount,
          mode: p.mode,
        })),
    });
  }

  const cropName = nextDraft.cropName?.value;
  let mandiRateContext: VoiceMandiRateContext | null = null;
  if (cropName) {
    const mandi =
      findMandiById(params.mandiId) ?? getDefaultMandiForLocale(locale);
    const bench = matchBenchmarkRateForCrop(cropName, mandi.id);
    if (bench) {
      mandiRateContext = applyMspComparison(
        {
          mandiName: mandi.name,
          commodity: bench.commodity,
          modalPrice: bench.modalPrice,
          mspFloor: bench.mspFloor,
          source: "benchmark",
        },
        nextDraft
      );
    }
  }

  const weightCutPct = liveBreakdown?.weightCutPct ?? 0;
  const apmcAlerts = liveBreakdown?.apmcAlerts ?? [];
  const sanityWarnings = checkDraftSanity({
    draft: nextDraft,
    rateCtx: mandiRateContext,
    breakdown: liveBreakdown,
    locale,
  });
  const usedSackUnit = /\b(bori|bag|bags|moota|mota)\b|बोरी|मूटा/i.test(params.transcript);
  if (usedSackUnit && !/\b\d+\s*(?:kg|kilo)\s*(?:per|each|ki)\b/i.test(params.transcript)) {
    sanityWarnings.push({
      code: "KG_VS_QUINTAL_WEIGHT",
      message:
        locale === "hi"
          ? "बोरी का अनुमान 50 किलो प्रति बोरी से लगाया है — पक्का करने के लिए तौला हुआ कुल वजन बताएं।"
          : "Estimated at 50 kg per bori — please confirm the measured weight per sack.",
    });
  }

  let buyerQuestion: string | undefined;
  if (weightCutPct > 2) {
    buyerQuestion =
      locale === "hi"
        ? "व्यापारी से पूछें: “नमी की रीडिंग कितनी आई थी? क्या आप पर्ची पर वजन कटौती लिख देंगे?”"
        : locale === "mr"
          ? "व्यापाऱ्याला विचारा: “ओलाव्याचे माप किती आले? तुम्ही पावतीवर कपात लिहून द्याल का?”"
          : "Ask the buyer: “What was the moisture reading, and will you write the deduction on the parchi?”";
  } else if (apmcAlerts.some((a) => a.code === "UNUSUAL_FARMER_COMMISSION")) {
    buyerQuestion =
      locale === "hi"
        ? "व्यापारी से पूछें: “APMC नियम से आढ़त खरीदार देता है — किसान के खाते में क्यों जोड़ी?”"
        : "Ask the buyer: “Under APMC rules, commission is paid by the buyer—why is it deducted here?”";
  }

  const shouldPromptReceiptPhoto =
    detectedIntent === "upload_receipt" ||
    (nextDraft.payments.length > 0 && liveBreakdown?.outcome === "UNEXPLAINED_SHORTFALL") ||
    weightCutPct > 2 ||
    apmcAlerts.length > 0;

  const cropIntroducedThisTurn = events.some(
    (ev) => ev.type === "SALE_FIELD_UPDATED" && ev.field === "cropName"
  );
  const announceRate = cropIntroducedThisTurn || detectedIntent === "check_rates";

  const assistantReply = buildVoiceAssistantReply({
    locale,
    breakdown: liveBreakdown,
    rateCtx: mandiRateContext,
    announceRate,
    shouldPromptPhoto: shouldPromptReceiptPhoto,
    unitConversion,
    partialCropName: cropName,
    hasWeight: Boolean(nextDraft.grossWeight?.value),
    hasRate: Boolean(nextDraft.ratePerUnit?.value),
    hasPayment: nextDraft.payments.length > 0,
    sanityWarnings,
    isBreakEvenQuery: detectedIntent === "break_even",
  });

  return {
    events,
    nextDraft,
    detectedIntent,
    detectedLocale: locale,
    liveBreakdown,
    mandiRateContext,
    unitConversion,
    apmcAlerts,
    sanityWarnings,
    buyerQuestion,
    shouldPromptReceiptPhoto,
    weightCutPct,
    assistantReply,
    announceRate,
  };
}
