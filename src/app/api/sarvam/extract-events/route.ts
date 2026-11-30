import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  TransactionEventSchema,
  type TransactionEvent,
  type WeightUnit,
} from "@/transactions/events";

const ExtractRequestSchema = z.object({
  transcript: z.string().min(1).max(2000),
  role: z.enum(["user", "assistant"]).default("user"),
});

const CROP_PATTERNS: Array<{ pattern: RegExp; canonical: string }> = [
  { pattern: /\b(wheat|gehu|gehun)\b|गेहूँ|गेहूं|गहू/i, canonical: "Wheat (गेहूँ)" },
  { pattern: /\b(soybean|soya)\b|सोयाबीन/i, canonical: "Soybean (सोयाबीन)" },
  { pattern: /\b(cotton|kapas)\b|कपास|कापूस/i, canonical: "Cotton (कपास)" },
  { pattern: /\b(onion|pyaz|kanda)\b|प्याज|कांदा/i, canonical: "Onion (प्याज)" },
  { pattern: /\b(paddy|rice|dhan)\b|धान|भात/i, canonical: "Paddy (धान)" },
  { pattern: /\b(chana|gram|chickpea)\b|चना|हरभरा/i, canonical: "Chana (चना)" },
  { pattern: /\b(maize|makka)\b|मक्का|मका/i, canonical: "Maize (मक्का)" },
];

function normalizeUnit(raw: string): WeightUnit {
  const lower = raw.toLowerCase();
  if (/tonne|ton|टन/.test(lower)) return "tonne";
  if (/quintal|qtl|क्विंटल|क्विंटल/.test(lower)) return "quintal";
  return "kg";
}

function cleanNumber(raw: string): string {
  return raw.replace(/,/g, "").trim();
}

/**
 * Deterministic server-side structured-event mapper for Sarvam agent transcripts.
 * Extracts candidate sale fields into typed TransactionEvents without treating
 * raw transcripts as confirmed financial records.
 */
export async function POST(request: NextRequest) {
  try {
    const json: unknown = await request.json();
    const parsed = ExtractRequestSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid transcript payload." },
        { status: 400 }
      );
    }

    const { transcript, role } = parsed.data;
    // Only extract farmer-stated facts from user turns
    if (role !== "user") {
      return NextResponse.json({ events: [] });
    }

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

    // 2. Weight + unit detection (e.g. "25 quintals", "25 क्विंटल", "500 kg")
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

    // 3. Rate detection (e.g. "₹2,400 per quintal", "2400 के भाव")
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

    // 4. Quantity deduction detection (e.g. "100 kg deducted", "100 किलो कटा", "100 किलो कड़ता")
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

    // 5. Payment received detection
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

    // Validate all emitted events against Zod schema
    const validated = events.filter(
      (ev) => TransactionEventSchema.safeParse(ev).success
    );

    return NextResponse.json({ events: validated });
  } catch {
    return NextResponse.json(
      { error: "Failed to parse transcript events." },
      { status: 500 }
    );
  }
}
