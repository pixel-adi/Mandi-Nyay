import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { type Locale } from "@/lib/i18n/dictionaries";
import { fetchAgmarknetWithCache } from "@/lib/rates/agmarknet-cache";
import {
  findMandiById,
  getDefaultMandiForLocale,
  matchBenchmarkRateForCrop,
  MSP_FLOOR_PRICES,
} from "@/lib/rates/mandi-rates";
import type { SaleDraft } from "@/transactions/events";
import {
  applyMspComparison,
  buildVoiceAssistantReply,
  runLocalVoiceOrchestration,
  type VoiceMandiRateContext,
  type VoiceUnitConversionResult,
} from "@/voice/local-orchestrator";

export type { VoiceMandiRateContext, VoiceUnitConversionResult };

const OrchestrateRequestSchema = z.object({
  transcript: z.string().min(1).max(2000),
  locale: z.string().optional(),
  mandiId: z.string().optional(),
  draft: z.custom<SaleDraft>().optional(),
});

async function upgradeWithLiveAgmarknet(
  cropName: string,
  locale: Locale,
  mandiId: string | undefined,
  existingCtx: VoiceMandiRateContext | null,
  draft: SaleDraft
): Promise<VoiceMandiRateContext | null> {
  const mandi = findMandiById(mandiId) ?? getDefaultMandiForLocale(locale);
  const bench = matchBenchmarkRateForCrop(cropName, mandi.id);
  if (!bench) return existingCtx;

  const agmarknet = await fetchAgmarknetWithCache({
    state: mandi.state,
    commodity: bench.commodity,
    limit: 5,
    timeoutMs: 2500,
  });
  const first = agmarknet?.records?.[0];
  const modal = Number(first?.modal_price);
  if (!Number.isFinite(modal) || modal <= 0) return existingCtx;

  return applyMspComparison(
    {
      mandiName: mandi.name,
      commodity: bench.commodity,
      modalPrice: modal,
      mspFloor: MSP_FLOOR_PRICES[bench.commodity] || bench.mspFloor,
      source: "live_agmarknet",
    },
    draft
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

    const base = runLocalVoiceOrchestration(parsed.data);
    const cropName = base.nextDraft.cropName?.value;
    let mandiRateContext = base.mandiRateContext;

    if (cropName) {
      mandiRateContext = await upgradeWithLiveAgmarknet(
        cropName,
        base.detectedLocale,
        parsed.data.mandiId,
        mandiRateContext,
        base.nextDraft
      );
    }

    const assistantReply = buildVoiceAssistantReply({
      locale: base.detectedLocale,
      breakdown: base.liveBreakdown,
      rateCtx: mandiRateContext,
      announceRate: base.announceRate,
      shouldPromptPhoto: base.shouldPromptReceiptPhoto,
      unitConversion: base.unitConversion,
      partialCropName: cropName,
    });

    return NextResponse.json({
      events: base.events,
      nextDraft: base.nextDraft,
      detectedIntent: base.detectedIntent,
      detectedLocale: base.detectedLocale,
      liveBreakdown: base.liveBreakdown,
      mandiRateContext,
      unitConversion: base.unitConversion,
      apmcAlerts: base.apmcAlerts,
      shouldPromptReceiptPhoto: base.shouldPromptReceiptPhoto,
      weightCutPct: base.weightCutPct,
      assistantReply,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to orchestrate voice turn." },
      { status: 500 }
    );
  }
}
