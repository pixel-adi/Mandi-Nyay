import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { reconcileSale } from "@/finance/engine";

type ReconciliationBreakdown = ReturnType<typeof reconcileSale>;
import { isSupportedLocale, type Locale } from "@/lib/i18n/dictionaries";
import {
  findMandiById,
  getDefaultMandiForLocale,
  matchBenchmarkRateForCrop,
  MSP_FLOOR_PRICES,
} from "@/lib/rates/mandi-rates";
import { applyTransactionEvent, createEmptyDraft } from "@/transactions/reducer";
import type { SaleDraft } from "@/transactions/events";
import {
  detectVoiceIntent,
  extractEventsFromTranscript,
} from "@/voice/event-extractor";

const OrchestrateRequestSchema = z.object({
  transcript: z.string().min(1).max(2000),
  locale: z.string().optional(),
  mandiId: z.string().optional(),
  draft: z.custom<SaleDraft>().optional(),
});

export interface VoiceMandiRateContext {
  mandiName: string;
  commodity: string;
  modalPrice: number;
  mspFloor?: number;
  source: "live_agmarknet" | "benchmark";
  userRate?: number;
  rateDeltaVsModal?: number;
}

const AGMARKNET_RESOURCE_URL =
  "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070";

async function lookupLiveOrBenchmarkCropRate(
  cropName: string,
  locale: Locale,
  mandiId?: string
): Promise<VoiceMandiRateContext | null> {
  const mandi = findMandiById(mandiId) ?? getDefaultMandiForLocale(locale);
  const bench = matchBenchmarkRateForCrop(cropName, mandi.id);
  const apiKey = process.env.DATA_GOV_API_KEY;

  if (apiKey && bench) {
    try {
      const url = new URL(AGMARKNET_RESOURCE_URL);
      url.searchParams.set("api-key", apiKey);
      url.searchParams.set("format", "json");
      url.searchParams.set("limit", "5");
      url.searchParams.set("filters[state]", mandi.state);
      url.searchParams.set("filters[commodity]", bench.commodity);

      const res = await fetch(url.toString(), {
        next: { revalidate: 1800 },
        signal: AbortSignal.timeout(2500),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          records?: Array<{ modal_price?: string | number; commodity?: string }>;
        };
        const first = json.records?.[0];
        const modal = Number(first?.modal_price);
        if (Number.isFinite(modal) && modal > 0) {
          return {
            mandiName: mandi.name,
            commodity: bench.commodity,
            modalPrice: modal,
            mspFloor: MSP_FLOOR_PRICES[bench.commodity] || bench.mspFloor,
            source: "live_agmarknet",
          };
        }
      }
    } catch {
      // Fallback smoothly to benchmark below
    }
  }

  if (!bench) return null;
  return {
    mandiName: mandi.name,
    commodity: bench.commodity,
    modalPrice: bench.modalPrice,
    mspFloor: bench.mspFloor,
    source: "benchmark",
  };
}

function buildAssistantReply(
  locale: Locale,
  breakdown: ReconciliationBreakdown | null,
  rateCtx: VoiceMandiRateContext | null,
  shouldPromptPhoto: boolean
): string {
  const isHi = locale === "hi" || locale === "mr";
  const parts: string[] = [];

  if (rateCtx) {
    if (isHi) {
      parts.push(
        `${rateCtx.mandiName} में ${rateCtx.commodity} का आज का मुख्य भाव ₹${rateCtx.modalPrice.toLocaleString("en-IN")}/क्विंटल है।`
      );
    } else {
      parts.push(
        `Today's ${rateCtx.mandiName} ${rateCtx.commodity} modal rate is ₹${rateCtx.modalPrice.toLocaleString("en-IN")}/q.`
      );
    }
  }

  if (breakdown) {
    if (isHi) {
      parts.push(
        `कुल उपज ₹${breakdown.grossAmount}, सही भुगतान ₹${breakdown.expectedPayment} बनते हैं (मिले ₹${breakdown.totalReceived})। अंतर: ₹${breakdown.difference}।`
      );
    } else {
      parts.push(
        `Gross ₹${breakdown.grossAmount}, net payable ₹${breakdown.expectedPayment}, received ₹${breakdown.totalReceived} (difference ₹${breakdown.difference}).`
      );
    }
  }

  if (shouldPromptPhoto) {
    parts.push(
      isHi
        ? "कटौती या अंतर की पक्की जांच के लिए कृपया मंडी की पर्ची की फ़ोटो नीचे अपलोड करें।"
        : "To verify cuts or shortfall, please upload a photo of your mandi parchi below."
    );
  }

  return (
    parts.join(" ") ||
    (isHi
      ? "कृपया फसल, वजन, भाव और मिले हुए पैसे बताएं।"
      : "Please tell me your crop, weight, rate, and amount received.")
  );
}

export async function POST(req: NextRequest) {
  try {
    const json: unknown = await req.json();
    const parsed = OrchestrateRequestSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid voice orchestration request." },
        { status: 400 }
      );
    }

    const { transcript, mandiId } = parsed.data;
    const locale: Locale =
      parsed.data.locale && isSupportedLocale(parsed.data.locale)
        ? parsed.data.locale
        : "hi";

    const events = extractEventsFromTranscript(transcript);
    const detectedIntent = detectVoiceIntent(transcript);

    let nextDraft: SaleDraft = parsed.data.draft ?? createEmptyDraft();
    for (const ev of events) {
      nextDraft = applyTransactionEvent(nextDraft, ev);
    }

    // Compute live reconciliation whenever weight & rate are known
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

    // Lookup live Agmarknet / benchmark rate for the crop
    const cropName = nextDraft.cropName?.value;
    let mandiRateContext: VoiceMandiRateContext | null = null;
    if (cropName) {
      mandiRateContext = await lookupLiveOrBenchmarkCropRate(
        cropName,
        locale,
        mandiId
      );
      if (mandiRateContext && nextDraft.ratePerUnit?.value) {
        const userRate = Number(nextDraft.ratePerUnit.value);
        if (Number.isFinite(userRate) && userRate > 0) {
          mandiRateContext.userRate = userRate;
          mandiRateContext.rateDeltaVsModal =
            userRate - mandiRateContext.modalPrice;
        }
      }
    }

    const grossAmt = liveBreakdown ? Number(liveBreakdown.grossAmount) : 0;
    const qtyCutAmt = liveBreakdown
      ? Number(liveBreakdown.quantityDeductionAmount)
      : 0;
    const weightCutPct = grossAmt > 0 ? (qtyCutAmt / grossAmt) * 100 : 0;

    const shouldPromptReceiptPhoto =
      detectedIntent === "upload_receipt" ||
      liveBreakdown?.outcome === "UNEXPLAINED_SHORTFALL" ||
      liveBreakdown?.outcome === "MISSING_INFORMATION" ||
      weightCutPct > 2;

    const assistantReply = buildAssistantReply(
      locale,
      liveBreakdown,
      mandiRateContext,
      shouldPromptReceiptPhoto
    );

    return NextResponse.json({
      events,
      detectedIntent,
      liveBreakdown,
      mandiRateContext,
      shouldPromptReceiptPhoto,
      weightCutPct: Number(weightCutPct.toFixed(1)),
      assistantReply,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to orchestrate voice turn." },
      { status: 500 }
    );
  }
}
