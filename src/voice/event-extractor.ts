import {
  TransactionEventSchema,
  type TransactionEvent,
  type WeightUnit,
} from "@/transactions/events";

export type VoiceActionIntent = "save" | "check_rates" | "upload_receipt" | "none";

const CROP_PATTERNS: Array<{ pattern: RegExp; canonical: string }> = [
  { pattern: /\b(wheat|gehu|gehun)\b|गेहूँ|गेहूं|गहू|ಗೋಧಿ|கோதுமை|ഗോതമ്പ്|গম/i, canonical: "Wheat (गेहूँ)" },
  { pattern: /\b(soybean|soya)\b|सोयाबीन|ಸೋಯಾಬೀನ್/i, canonical: "Soybean (सोयाबीन)" },
  { pattern: /\b(cotton|kapas)\b|कपास|कापूस|ಹತ್ತಿ|பருத்தி/i, canonical: "Cotton (कपास)" },
  { pattern: /\b(onion|pyaz|kanda)\b|प्याज|कांदा|ಈರುಳ್ಳಿ|வெங்காயம்|സവാള|পেঁয়াজ/i, canonical: "Onion (प्याज)" },
  { pattern: /\b(paddy|rice|dhan)\b|धान|भात|ಭತ್ತ|நெல்|നെല്ല്|ধান/i, canonical: "Paddy (धान)" },
  { pattern: /\b(chana|gram|chickpea)\b|चना|हरभरा|ಕಡಲೆ/i, canonical: "Chana (चना)" },
  { pattern: /\b(maize|makka)\b|मक्का|मका|ಮೆಕ್ಕೆಜೋಳ/i, canonical: "Maize (मक्का)" },
];

function normalizeUnit(raw: string): WeightUnit {
  const lower = raw.toLowerCase();
  if (/tonne|ton|टन/.test(lower)) return "tonne";
  if (/quintal|qtl|क्विंटल/.test(lower)) return "quintal";
  return "kg";
}

function cleanNumber(raw: string): string {
  return raw.replace(/,/g, "").trim();
}

export function detectVoiceIntent(transcript: string): VoiceActionIntent {
  if (/save|calculate|hisaab dikhao|रसीद बनाओ|सेव कर|हिसाब बताओ|சேமி|ಉಳಿಸಿ|സേവ്|সেভ/i.test(transcript)) {
    return "save";
  }
  if (/parchi|receipt|photo|upload|पर्ची|फ़ोटो|रसीद अपलोड|ரசீது|ರಶೀದಿ/i.test(transcript)) {
    return "upload_receipt";
  }
  if (/mandi rate|market rate|aaj ka bhav|आज का भाव|बाजारभाव|ದರ|விலை|വില|দর/i.test(transcript)) {
    return "check_rates";
  }
  return "none";
}

export function extractEventsFromTranscript(transcript: string): TransactionEvent[] {
  const now = new Date().toISOString();
  const events: TransactionEvent[] = [];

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

  // 2. Weight + unit detection
  const weightMatch = transcript.match(
    /(\d+(?:,\d+)*(?:\.\d+)?)\s*(quintals?|qtl|tonnes?|tons?|kg|kilo|kilograms?|क्विंटल|किलो|टन)/i
  );
  if (weightMatch) {
    events.push({
      type: "SALE_FIELD_UPDATED",
      field: "grossWeight",
      value: cleanNumber(weightMatch[1]),
      source: "voice",
      timestamp: now,
    });
    const unit = normalizeUnit(weightMatch[2]);
    events.push({
      type: "SALE_FIELD_UPDATED",
      field: "weightUnit",
      value: unit,
      source: "voice",
      timestamp: now,
    });
  }

  // 3. Rate detection
  const rateMatch = transcript.match(
    /(?:₹|rs\.?|rupees?|rate|at|भाव)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:per|\/|के भाव|दराने|प्रती)\s*(quintal|qtl|tonne|ton|kg|क्विंटल|किलो|टन)?/i
  );
  if (rateMatch && Number(cleanNumber(rateMatch[1])) >= 50) {
    events.push({
      type: "SALE_FIELD_UPDATED",
      field: "ratePerUnit",
      value: cleanNumber(rateMatch[1]),
      source: "voice",
      timestamp: now,
    });
    if (rateMatch[2]) {
      events.push({
        type: "SALE_FIELD_UPDATED",
        field: "rateUnit",
        value: normalizeUnit(rateMatch[2]),
        source: "voice",
        timestamp: now,
      });
    }
  }

  // 4. Quantity deduction detection
  const qtyDedMatch = transcript.match(
    /(\d+(?:,\d+)*(?:\.\d+)?)\s*(kg|kilo|kilograms?|किलो)\s*(?:deducted|cut|kadta|कटा|कड़ता|वजा)/i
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
  }

  // 5. Transport deduction detection
  const transportMatch = transcript.match(
    /(?:₹|rs\.?)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:transport|bhada|भाड़ा|भाडे)/i
  );
  if (transportMatch) {
    events.push({
      type: "SALE_DEDUCTION_ADDED",
      deduction: {
        id: `ded_transport_${Date.now()}`,
        label: "Transport / भाड़ा",
        kind: "transport",
        amountOrQty: cleanNumber(transportMatch[1]),
        confirmed: false,
      },
      timestamp: now,
    });
  }

  // 6. Payment received detection
  const receivedMatch = transcript.match(
    /(?:received|got|paid|मिले|मिळाले)\s*(?:₹|rs\.?)?\s*(\d+(?:,\d+)*(?:\.\d+)?)|(?:₹|rs\.?)\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:received|मिले|मिळाले)/i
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
      timestamp: now,
    });
  }

  return events.filter((ev) => TransactionEventSchema.safeParse(ev).success);
}
