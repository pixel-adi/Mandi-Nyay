import { convertMandiUnit } from "@/finance/engine";
import type { ExtendedMandiUnit } from "@/finance/types";
import {
  TransactionEventSchema,
  type SaleDraft,
  type TransactionEvent,
  type WeightUnit,
} from "@/transactions/events";

export type VoiceActionIntent =
  | "save"
  | "check_rates"
  | "upload_receipt"
  | "show_buyer"
  | "convert_units"
  | "open_history"
  | "open_rates"
  | "query_pending"
  | "break_even"
  | "reset"
  | "none";

export interface UnitConversionQuery {
  value: string;
  fromUnit: ExtendedMandiUnit;
  toUnit: ExtendedMandiUnit;
}

const CROP_PATTERNS: Array<{ pattern: RegExp; canonical: string }> = [
  { pattern: /\b(wheat|gehu|gehun)\b|गेहूँ|गेहूं|गेहुं|गहू|ಗೋಧಿ|கோதுமை|ഗോതമ്പ്|গম/i, canonical: "Wheat (गेहूँ)" },
  { pattern: /\b(soybean|soya|soyabean)\b|सोयाबीन|सोया|ಸೋಯಾಬೀನ್/i, canonical: "Soybean (सोयाबीन)" },
  { pattern: /\b(cotton|kapas)\b|कपास|कपूस|कापूस|ಹತ್ತಿ|பருத்தி/i, canonical: "Cotton (कपास)" },
  { pattern: /\b(onion|pyaz|pyaaz|kanda)\b|प्याज|प्याज़|कांदा|कांदे|ಈರುಳ್ಳಿ|வெங்காயம்|സവാള|পেঁয়াজ/i, canonical: "Onion (प्याज)" },
  { pattern: /\b(paddy|rice|dhan|dhaan|chawal)\b|धान|भात|ಭತ್ತ|நெல்|നെല്ല്|ধান/i, canonical: "Paddy (धान)" },
  { pattern: /\b(chana|chane|gram|chickpea|harbara)\b|चना|चने|चनों|हरभरा|ಕಡಲೆ/i, canonical: "Chana (चना)" },
  { pattern: /\b(maize|makka|corn)\b|मक्का|मक्के|मका|ಮೆಕ್ಕೆಜೋಳ/i, canonical: "Maize (मक्का)" },
  { pattern: /\b(mustard|sarson|sarso)\b|सरसों|सरसो|मोहरी|ಸಾಸಿವೆ|கடுகு/i, canonical: "Mustard (सरसों)" },
  { pattern: /\b(potato|aloo|alu|batata)\b|आलू|आलुओं|बटाटा|बटाटे|ಆಲೂಗಡ್ಡೆ|உருளைக்கிழங்கு/i, canonical: "Potato (आलू)" },
  { pattern: /\b(tomato|tamatar)\b|टमाटर|टोमॅटो|ಟೊಮೆಟೊ|தக்காளி/i, canonical: "Tomato (टमाटर)" },
  { pattern: /\b(tur|toor|arhar|pigeon\s*pea)\b|तूर|अरहर|ತೊಗರಿ/i, canonical: "Tur / Arhar (तूर)" },
  { pattern: /\b(groundnut|peanut|moongfali|mungfali)\b|मूंगफली|मूँगफली|शेंगदाणा|शेंगदाणे|ಕಡಲೆಕಾಯಿ/i, canonical: "Groundnut (मूंगफली)" },
  { pattern: /\b(garlic|lahsun|lasun)\b|लहसुन|लहसून|लसूण|ಬೆಳ್ಳುಳ್ಳಿ/i, canonical: "Garlic (लहसुन)" },
  { pattern: /\b(turmeric|haldi)\b|हल्दी|हळद|ಅರಿಶಿನ|மஞ்சள்/i, canonical: "Turmeric (हल्दी)" },
  { pattern: /\b(bajra|pearl\s*millet)\b|बाजरा|बाजरे|बाजरी|ಸಜ್ಜೆ/i, canonical: "Bajra (बाजरा)" },
  { pattern: /\b(jowar|sorghum)\b|ज्वार|ज्वारी|ಜೋಳ/i, canonical: "Jowar (ज्वार)" },
];

const HINDI_NUMBER_WORDS: Record<string, number> = {
  ek: 1,
  do: 2,
  teen: 3,
  char: 4,
  chaar: 4,
  paanch: 5,
  panch: 5,
  chhe: 6,
  saat: 7,
  aath: 8,
  nau: 9,
  das: 10,
  gyarah: 11,
  barah: 12,
  pandrah: 15,
  bees: 20,
  pachis: 25,
  pachchis: 25,
  tees: 30,
  chaalis: 40,
  chalis: 40,
  pachaas: 50,
  pachas: 50,
  saath: 60,
  sattar: 70,
  assi: 80,
  nabbe: 90,
};

const UNICODE_DIGIT_OFFSETS = [
  0x0966, // Devanagari ०-९
  0x0ce6, // Kannada ೦-೯
  0x0be6, // Tamil ௦-௯
  0x0d66, // Malayalam ൦-൯
  0x09e6, // Bengali ০-৯
];

function normalizeUnicodeDigits(input: string): string {
  return input.replace(/[\u0966-\u096F\u0CE6-\u0CEF\u0BE6-\u0BEF\u0D66-\u0D6F\u09E6-\u09EF]/g, (ch) => {
    const code = ch.charCodeAt(0);
    for (const base of UNICODE_DIGIT_OFFSETS) {
      if (code >= base && code <= base + 9) {
        return String(code - base);
      }
    }
    return ch;
  });
}

const DEVANAGARI_NUMBER_MAP: Record<string, string> = {
  "डेढ़": "1.5", "डेढ": "1.5", "ढाई": "2.5",
  "एक": "1", "दो": "2", "तीन": "3", "चार": "4", "पाँच": "5", "पांच": "5",
  "छह": "6", "छे": "6", "सात": "7", "आठ": "8", "नौ": "9", "दस": "10",
  "ग्यारह": "11", "बारह": "12", "तेरह": "13", "चौदह": "14", "पंद्रह": "15", "पन्द्रह": "15",
  "सोलह": "16", "सत्रह": "17", "अठारह": "18", "उन्नीस": "19", "बीस": "20",
  "इक्कीस": "21", "बाईस": "22", "तेईस": "23", "चौबीस": "24", "पच्चीस": "25",
  "छब्बीस": "26", "सत्ताईस": "27", "अट्ठाईस": "28", "उनतीस": "29", "तीस": "30",
  "इकतीस": "31", "बत्तीस": "32", "तैंतीस": "33", "चौंतीस": "34", "पैंतीस": "35",
  "छत्तीस": "36", "सैंतीस": "37", "अड़तीस": "38", "उनतालीस": "39", "चालीस": "40",
  "इकतालीस": "41", "बयालीस": "42", "तैंतालीस": "43", "चौवालीस": "44", "चवालीस": "44", "पैंतालीस": "45",
  "छियालीस": "46", "सैंतालीस": "47", "अड़तालीस": "48", "उनचास": "49", "पचास": "50",
  "इक्यावन": "51", "बावन": "52", "तिरेपन": "53", "तिरपन": "53", "चौवन": "54", "पचपन": "55",
  "छप्पन": "56", "सत्तावन": "57", "अट्ठावन": "58", "उनसठ": "59", "साठ": "60",
  "इकसठ": "61", "बासठ": "62", "तिरसठ": "63", "चौंसठ": "64", "पैंसठ": "65",
  "छियासठ": "66", "सड़सठ": "67", "अड़सठ": "68", "उनहत्तर": "69", "सत्तर": "70",
  "इकहत्तर": "71", "बहत्तर": "72", "तिहत्तर": "73", "चौहत्तर": "74", "पचहत्तर": "75",
  "छिहत्तर": "76", "सतहत्तर": "77", "अठहत्तर": "78", "उनासी": "79", "अस्सी": "80",
  "इक्यासी": "81", "बयासी": "82", "तिरासी": "83", "चौरासी": "84", "पचासी": "85",
  "छियासी": "86", "सत्तासी": "87", "अट्ठासी": "88", "नवासी": "89", "नब्बे": "90",
  "इक्यानवे": "91", "बानवे": "92", "तिरानवे": "93", "चौरानवे": "94", "पचानवे": "95",
  "छियानवे": "96", "सत्तानवे": "97", "अट्ठानवे": "98", "निन्यानवे": "99",
};

const DEVANAGARI_NUMBER_WORDS: Array<[RegExp, string]> = Object.entries(
  DEVANAGARI_NUMBER_MAP
).map(([word, num]) => [
  new RegExp(`(^|[\\s,।.!?;:])${word}(?=$|[\\s,।.!?;:])`, "g"),
  `$1${num}`,
]);

/**
 * Normalizes Indian shorthand ("50k", "50 हज़ार", "24 सौ", "1.5 लाख"), Unicode digits, and spoken number words.
 */
export function normalizeIndianNumbers(raw: string): string {
  let text = normalizeUnicodeDigits(raw);

  // 1. Replace standalone spoken Roman & Devanagari number words BEFORE multiplier expansion
  for (const [word, num] of Object.entries(HINDI_NUMBER_WORDS)) {
    text = text.replace(new RegExp(`\\b${word}\\b`, "gi"), String(num));
  }
  for (const [pattern, replacement] of DEVANAGARI_NUMBER_WORDS) {
    text = text.replace(pattern, replacement);
  }

  // 2. Compound spoken thousands + hundreds (e.g. "2 हजार 4 सौ" -> "2400", "2 हजार 400" -> "2400")
  text = text
    .replace(
      /(\d+(?:\.\d+)?)\s*(?:thousand|hazar|hazaar|हज़ार|हजार)\s+(\d+(?:\.\d+)?)\s*(?:hundred|sau|सौ)(?=$|[\s,।.!?;:])/gi,
      (_, th, hu) => String(Math.round(Number(th) * 1000 + Number(hu) * 100))
    )
    .replace(
      /(\d+(?:\.\d+)?)\s*(?:thousand|hazar|hazaar|हज़ार|हजार)\s+(\d{1,3})(?=$|[\s,।.!?;:])/gi,
      (_, th, rem) => String(Math.round(Number(th) * 1000 + Number(rem)))
    );

  // 3. Single Indian/English multipliers (NOTE: avoid ASCII \b after Devanagari!)
  text = text
    .replace(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|लाख)(?=$|[\s,।.!?;:])/gi, (_, n) =>
      String(Math.round(Number(n) * 100000))
    )
    .replace(/(\d+(?:\.\d+)?)\s*k(?=$|[\s,।.!?;:])/gi, (_, n) =>
      String(Math.round(Number(n) * 1000))
    )
    .replace(
      /(\d+(?:\.\d+)?)\s*(?:thousand|hazar|hazaar|हज़ार|हजार)(?=$|[\s,।.!?;:])/gi,
      (_, n) => String(Math.round(Number(n) * 1000))
    )
    .replace(
      /(\d+(?:\.\d+)?)\s*(?:hundred|sau|सौ)(?=$|[\s,।.!?;:])/gi,
      (_, n) => String(Math.round(Number(n) * 100))
    );

  return text;
}

function normalizeExtendedUnit(raw: string): ExtendedMandiUnit {
  const lower = raw.toLowerCase();
  if (/tonne|ton|टन/.test(lower)) return "tonne";
  if (/qu?i[nc]*t[ae]?l|qtl|\bq\b|क्विंटल/.test(lower)) return "quintal";
  if (/mann|man|maund|मन/.test(lower)) return "mann";
  if (/bori|bag|bags|बोरी/.test(lower)) return "bori";
  if (/moota|mota|मूटा/.test(lower)) return "moota";
  return "kg";
}

function toBaseWeight(
  valueStr: string,
  unit: ExtendedMandiUnit
): { value: string; unit: WeightUnit } {
  if (unit === "mann" || unit === "bori" || unit === "moota") {
    return { value: convertMandiUnit(valueStr, unit, "kg"), unit: "kg" };
  }
  return { value: valueStr, unit };
}

function cleanNumber(raw: string): string {
  return raw.replace(/,/g, "").trim();
}

export function detectVoiceIntent(transcript: string): VoiceActionIntent {
  if (/show buyer|counter proof|buyer card|दुकानदार को दिखा|व्यापारी को दिखा|प्रूफ दिखा/i.test(transcript)) {
    return "show_buyer";
  }
  if (/break\s*even|minimum.*rate|what rate.*need|kitna bhav chahiye|kam se kam.*bhav/i.test(transcript)) {
    return "break_even";
  }
  if (/pending money|pending dues|how much.*pending|kitna.*baaki|total.*shortfall|बाकी पैसे|कुल बकाया/i.test(transcript)) {
    return "query_pending";
  }
  if (/open rates|show rates|mandi rates page|भाव दिखाओ/i.test(transcript)) {
    return "open_rates";
  }
  if (/convert|kitna quintal|kitne kilo|to quintal|to kg|mein kitna|बदलो/i.test(transcript)) {
    return "convert_units";
  }
  if (/open history|past receipts|my history|purana hisaab|इतिहास|पुरानी पर्ची/i.test(transcript)) {
    return "open_history";
  }
  if (/reset chat|new demo|clear chat|नया हिसाब/i.test(transcript)) {
    return "reset";
  }
  if (/save|calculate|hisaab dikhao|रसीद बनाओ|सेव कर|हिसाब बताओ|சேமி|ಉಳಿಸಿ|സേവ്|সেভ/i.test(transcript)) {
    return "save";
  }
  if (/parchi|receipt|photo|upload|पर्ची|फ़ोटो|रसीद अपलोड|ரசீது|ರಶೀದಿ/i.test(transcript)) {
    return "upload_receipt";
  }
  if (/mandi rate|market rate|aaj ka bhav|rate in|bhav kya|आज का भाव|बाजारभाव|ದರ|விலை|വില|দর/i.test(transcript)) {
    return "check_rates";
  }
  return "none";
}

export function extractUnitConversionQuery(
  rawTranscript: string
): UnitConversionQuery | null {
  const transcript = normalizeIndianNumbers(rawTranscript);
  const unitRegex =
    "(quintals?|qtl|tonnes?|tons?|kg|kilo|kilograms?|mann|man|maund|bori|bags?|moota|क्विंटल|किलो|टन|मन|बोरी|मूटा)";
  const match = transcript.match(
    new RegExp(`(\\d+(?:,\\d+)*(?:\\.\\d+)?)\\s*${unitRegex}.*?(?:to|in|mein|into)\\s*${unitRegex}`, "i")
  );
  if (!match) return null;
  return {
    value: cleanNumber(match[1]),
    fromUnit: normalizeExtendedUnit(match[2]),
    toUnit: normalizeExtendedUnit(match[3]),
  };
}

export function extractEventsFromTranscript(
  rawTranscript: string,
  existingDraft?: SaleDraft
): TransactionEvent[] {
  const transcript = normalizeIndianNumbers(rawTranscript);
  const now = new Date().toISOString();
  const events: TransactionEvent[] = [];
  const isCorrection = /\b(actually|sorry|change|make it|update|nahi|instead)\b|नहीं|गलत|बदल/i.test(
    transcript
  );

  // 1. Crop detection
  for (const { pattern, canonical } of CROP_PATTERNS) {
    if (pattern.test(transcript)) {
      events.push({
        type: "SALE_FIELD_UPDATED",
        field: "cropName",
        value: canonical,
        source: "voice",
        timestamp: now,
      });
      break;
    }
  }

  // 2. Weight + unit detection (including regional mann/bori/moota)
  let detectedWeightKg: number | null = null;
  const weightMatch = transcript.match(
    /(\d+(?:,\d+)*(?:\.\d+)?)\s*(qu?i[nc]*t[ae]?l?s?|qtl|tonnes?|tons?|kg|kilo|kilograms?|mann|man|maund|bori|bags?|moota|क्विंटल|किलो|टन|मन|बोरी|मूटा)(?!\s*(?:deducted|cut|kadta|karda|कटा|कड़ता|वजा))/i
  );
  if (weightMatch) {
    const extUnit = normalizeExtendedUnit(weightMatch[2]);
    const base = toBaseWeight(cleanNumber(weightMatch[1]), extUnit);
    detectedWeightKg = Number(convertMandiUnit(base.value, base.unit, "kg"));
    events.push({
      type: "SALE_FIELD_UPDATED",
      field: "grossWeight",
      value: base.value,
      source: "voice",
      timestamp: now,
    });
    events.push({
      type: "SALE_FIELD_UPDATED",
      field: "weightUnit",
      value: base.unit,
      source: "voice",
      timestamp: now,
    });
  } else if (existingDraft?.grossWeight?.value && existingDraft?.weightUnit?.value) {
    detectedWeightKg = Number(
      convertMandiUnit(
        existingDraft.grossWeight.value,
        existingDraft.weightUnit.value,
        "kg"
      )
    );
  }

  // 3. Rate detection (supports English, Hindi, Marathi, and common typos like "in 1800 per quicntal")
  const rateMatch =
    transcript.match(
      /(?:₹|\brs\.?|\brupees?|\brate(?:\s+(?:is|was|of))?|\bsold\s+(?:at|for)|\bin|\bat|@|भाव|दर|दराने|दरात)\s*[:\-]?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:rupees?|रुपये|रुपए)?\s*(?:per|\/|के भाव|दराने|प्रती|प्रति|ka bhav|mein|me|ला)?\s*(qu?i[nc]*t[ae]?l?s?|qtl|q|tonne|ton|kg|क्विंटल|किलो|टन)?/i
    ) ??
    transcript.match(
      /(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:rupees?|रुपये|रुपए)?\s*(?:per|\/|के भाव|के हिसाब|दराने|दरात|चा भाव|प्रती|प्रति|ka bhav|mein becha|me becha|ला विकले|मध्ये विकले)\s*(qu?i[nc]*t[ae]?l?s?|qtl|q|tonne|ton|kg|क्विंटल|किलो|टन)?/i
    );
  let matchedRate = false;
  if (rateMatch && Number(cleanNumber(rateMatch[1])) >= 20) {
    matchedRate = true;
    const rateVal = cleanNumber(rateMatch[1]);
    events.push({
      type: "SALE_FIELD_UPDATED",
      field: "ratePerUnit",
      value: rateVal,
      source: "voice",
      timestamp: now,
    });
    if (rateMatch[2]) {
      const unit = normalizeExtendedUnit(rateMatch[2]);
      const baseUnit: WeightUnit =
        unit === "tonne" || unit === "kg" ? unit : "quintal";
      events.push({
        type: "SALE_FIELD_UPDATED",
        field: "rateUnit",
        value: baseUnit,
        source: "voice",
        timestamp: now,
      });
    }
  }

  // 4. Quantity deduction detection (kg OR percentage like "4% kadta")
  const qtyDedMatch = transcript.match(
    /(\d+(?:,\d+)*(?:\.\d+)?)\s*(kg|kilo|kilograms?|किलो)\s*(?:deducted|cut|kadta|karda|moisture|wastage|कटा|कड़ता|वजा)/i
  );
  const pctDedMatch = transcript.match(
    /(\d+(?:\.\d+)?)\s*%\s*(?:deducted|cut|kadta|karda|moisture|wastage|कटा|कड़ता|वजा)/i
  );
  if (qtyDedMatch) {
    events.push({
      type: "SALE_DEDUCTION_ADDED",
      deduction: {
        id: `ded_qty_${Date.now()}`,
        label: "Kadta / Weight Cut",
        kind: "quantity",
        amountOrQty: cleanNumber(qtyDedMatch[1]),
        unit: "kg",
        confirmed: false,
      },
      timestamp: now,
    });
  } else if (pctDedMatch && detectedWeightKg && detectedWeightKg > 0) {
    const kgCut = ((detectedWeightKg * Number(pctDedMatch[1])) / 100).toFixed(2);
    events.push({
      type: "SALE_DEDUCTION_ADDED",
      deduction: {
        id: `ded_pct_${Date.now()}`,
        label: `Kadta (${pctDedMatch[1]}%)`,
        kind: "quantity",
        amountOrQty: kgCut,
        unit: "kg",
        confirmed: false,
      },
      timestamp: now,
    });
  }

  // 5. Monetary deductions (transport, hammali/labour, commission/arhat, mandi fee)
  const monetaryPatterns: Array<{
    regex: RegExp;
    kind: "transport" | "labour" | "commission" | "mandi_fee";
    label: string;
  }> = [
    {
      regex: /(?:₹|rs\.?)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:transport|bhada|tempo|tractor|भाड़ा|भाडे)/i,
      kind: "transport",
      label: "Transport / भाड़ा",
    },
    {
      regex: /(?:₹|rs\.?)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:hammali|tulai|labour|loading|unloading|bharai|हम्माली|तुलाई)/i,
      kind: "labour",
      label: "Hammali / Weighing",
    },
    {
      regex: /(?:₹|rs\.?)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:commission|arhat|aadat|dalali|brokerage|आढ़त|दलाली)/i,
      kind: "commission",
      label: "Commission / आढ़त",
    },
    {
      regex: /(?:₹|rs\.?)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:mandi\s*tax|mandi\s*shulk|cess|मंडी\s*शुल्क)/i,
      kind: "mandi_fee",
      label: "Mandi Fee",
    },
  ];

  monetaryPatterns.forEach(({ regex, kind, label }, idx) => {
    const m = transcript.match(regex);
    if (m) {
      events.push({
        type: "SALE_DEDUCTION_ADDED",
        deduction: {
          id: `ded_${kind}_${Date.now()}_${idx}`,
          label,
          kind,
          amountOrQty: cleanNumber(m[1]),
          confirmed: false,
        },
        timestamp: now,
      });
    }
  });

  // 6. Payment received detection
  const receivedMatch = transcript.match(
    /(?:received|got|paid|gave\s*me|mila|mile|मिले|मिला|मिळाले|दिले)\s*(?:₹|rs\.?)?\s*(\d+(?:,\d+)*(?:\.\d+)?)|(?:₹|rs\.?)?\s*(\d+(?:,\d+)*(?:\.\d+)?)(?:\s*(?:rupees?|rs\.?|रुपये|रुपए|नकद|कैश|cash|ही))*\s*(?:received|mila|mile|मिले|मिला|मिळाले|दिले)/i
  );
  const receivedAmt = receivedMatch?.[1] ?? receivedMatch?.[2];
  if (receivedAmt) {
    events.push({
      type: "SALE_PAYMENT_ADDED",
      payment: {
        id: `pay_${Date.now()}`,
        amount: cleanNumber(receivedAmt),
        mode: "cash",
        confirmed: false,
      },
      replace: isCorrection,
      timestamp: now,
    });
  }

  // 7. Contextual bare-number fallback (e.g. user answers "2400" when asked for rate)
  const hasNumericUpdate =
    Boolean(weightMatch) ||
    matchedRate ||
    Boolean(qtyDedMatch) ||
    Boolean(pctDedMatch) ||
    Boolean(receivedAmt);
  if (!hasNumericUpdate) {
    const bareMatch = transcript.match(/(?:₹|rs\.?)?\s*(\d+(?:,\d+)*(?:\.\d+)?)/i);
    if (bareMatch) {
      const valStr = cleanNumber(bareMatch[1]);
      const valNum = Number(valStr);
      if (Number.isFinite(valNum) && valNum > 0) {
        if (
          !existingDraft?.ratePerUnit?.value &&
          (Boolean(existingDraft?.grossWeight?.value) || (valNum >= 200 && valNum <= 25000))
        ) {
          events.push({
            type: "SALE_FIELD_UPDATED",
            field: "ratePerUnit",
            value: valStr,
            source: "voice",
            timestamp: now,
          });
        } else if (!existingDraft?.grossWeight?.value && valNum < 500) {
          events.push({
            type: "SALE_FIELD_UPDATED",
            field: "grossWeight",
            value: valStr,
            source: "voice",
            timestamp: now,
          });
        } else if (
          existingDraft?.grossWeight?.value &&
          existingDraft?.ratePerUnit?.value &&
          existingDraft.payments.length === 0
        ) {
          events.push({
            type: "SALE_PAYMENT_ADDED",
            payment: {
              id: `pay_${Date.now()}`,
              amount: valStr,
              mode: "cash",
              confirmed: false,
            },
            timestamp: now,
          });
        }
      }
    }
  }

  return events.filter((ev) => TransactionEventSchema.safeParse(ev).success);
}

export interface AssistantSummarySync {
  cropName?: string;
  grossWeight?: string;
  weightUnit?: WeightUnit;
  ratePerUnit?: string;
  expectedPayment: number;
  totalReceived: number;
  difference: number;
}

/**
 * Parses an assistant reconciliation recap (e.g. Sarvam Samvaad spoken summary)
 * so the static Live Hisaab card stays 100% synchronized with what the agent just told the farmer.
 */
export function extractAssistantSummarySync(
  rawAssistantText: string
): AssistantSummarySync | null {
  const text = normalizeIndianNumbers(rawAssistantText);

  const expectedMatch =
    text.match(
      /(?:कुल|total|payable|expected|बनने\s*चाहिए\s*थे|मिलने\s*थे)[^0-9₹]{0,20}(?:₹|rs\.?)?\s*(\d+(?:,\d+)*(?:\.\d+)?)/i
    ) ??
    text.match(
      /(?:₹|rs\.?)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:रुपये|रुपए|rupees?)?\s*(?:बनने\s*चाहिए\s*थे|मिलने\s*चाहिए\s*थे|मिलने\s*थे|होने\s*चाहिए|payable|expected)/i
    );

  const receivedMatch =
    text.match(
      /(?:आपको|आपने|received|paid|got)[^0-9₹]{0,18}(?:₹|rs\.?)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:रुपये|रुपए|rupees?)?\s*(?:मिले|मिला|मिळाले|प्राप्त|received|paid)?/i
    ) ??
    text.match(
      /(?:₹|rs\.?)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:रुपये|रुपए|rupees?)?\s*(?:मिले|मिला|मिळाले|received|paid)/i
    );

  if (!expectedMatch || !receivedMatch) return null;

  const expectedPayment = Number(cleanNumber(expectedMatch[1]));
  const totalReceived = Number(cleanNumber(receivedMatch[1]));
  if (
    !Number.isFinite(expectedPayment) ||
    expectedPayment <= 0 ||
    !Number.isFinite(totalReceived) ||
    totalReceived < 0
  ) {
    return null;
  }

  const diffMatch =
    text.match(
      /(?:अभी|बाकी|अंतर|shortfall|remaining|pending|difference)[^0-9₹]{0,18}(?:₹|rs\.?)?\s*(\d+(?:,\d+)*(?:\.\d+)?)/i
    ) ??
    text.match(
      /(?:₹|rs\.?)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:रुपये|रुपए|rupees?)?\s*(?:और\s*मिलने\s*बाकी|बाकी\s*हैं|कम\s*मिले|short|remaining|pending)/i
    );

  const parsedDiff = diffMatch ? Number(cleanNumber(diffMatch[1])) : NaN;
  const difference =
    Number.isFinite(parsedDiff) && parsedDiff >= 0
      ? parsedDiff
      : Math.max(0, expectedPayment - totalReceived);

  let cropName: string | undefined;
  for (const { pattern, canonical } of CROP_PATTERNS) {
    if (pattern.test(text)) {
      cropName = canonical;
      break;
    }
  }

  let grossWeight: string | undefined;
  let weightUnit: WeightUnit | undefined;
  const weightMatch = text.match(
    /(\d+(?:,\d+)*(?:\.\d+)?)\s*(qu?i[nc]*t[ae]?l?s?|qtl|tonnes?|tons?|kg|kilo|kilograms?|mann|man|maund|bori|bags?|क्विंटल|किलो|टन|मन|बोरी)/i
  );
  if (weightMatch) {
    const ext = normalizeExtendedUnit(weightMatch[2]);
    const base = toBaseWeight(cleanNumber(weightMatch[1]), ext);
    grossWeight = base.value;
    weightUnit = base.unit;
  }

  const rateMatch = text.match(
    /(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:रुपये|रुपए|rupees?)?\s*(?:के भाव|के हिसाब|दराने|per\s*quintal|\/q)/i
  );
  const ratePerUnit = rateMatch ? cleanNumber(rateMatch[1]) : undefined;

  return {
    cropName,
    grossWeight,
    weightUnit,
    ratePerUnit,
    expectedPayment,
    totalReceived,
    difference,
  };
}
