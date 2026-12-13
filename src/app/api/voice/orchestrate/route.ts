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
import type { SaleDraft, TransactionEvent } from "@/transactions/events";
import { applyTransactionEvent } from "@/transactions/reducer";
import { reconcileSale } from "@/finance/engine";
import { checkDraftSanity } from "@/voice/sanity-checker";
import { getSarvamSubscriptionKey } from "@/lib/sarvam-key";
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

async function extractWithSarvamFallback(
  transcript: string
): Promise<TransactionEvent[]> {
  const apiKey = getSarvamSubscriptionKey();
  if (!apiKey || !/\d/.test(transcript)) return [];

  try {
    const res = await fetch("https://api.sarvam.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body: JSON.stringify({
        model: "sarvam-m",
        temperature: 0,
        messages: [
          {
            role: "system",
            content:
              'Extract Indian mandi sale fields as strict JSON only: {"crop":string|null,"grossWeight":number|null,"weightUnit":"kg"|"quintal"|"tonne"|null,"ratePerUnit":number|null,"amountReceived":number|null}. Return null for any field NOT explicitly stated by the user. Never guess, estimate, or invent values. No prose.',
          },
          { role: "user", content: transcript },
        ],
      }),
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = data.choices?.[0]?.message?.content ?? "";
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return [];
    const obj = JSON.parse(jsonMatch[0]) as {
      crop?: string | null;
      grossWeight?: number | null;
      weightUnit?: "kg" | "quintal" | "tonne" | null;
      ratePerUnit?: number | null;
      amountReceived?: number | null;
    };
    const now = new Date().toISOString();
    const out: TransactionEvent[] = [];
    if (obj.crop) {
      out.push({
        type: "SALE_FIELD_UPDATED",
        field: "cropName",
        value: obj.crop,
        source: "voice",
        timestamp: now,
      });
    }
    if (obj.grossWeight && obj.grossWeight > 0) {
      out.push({
        type: "SALE_FIELD_UPDATED",
        field: "grossWeight",
        value: String(obj.grossWeight),
        source: "voice",
        timestamp: now,
      });
      if (obj.weightUnit) {
        out.push({
          type: "SALE_FIELD_UPDATED",
          field: "weightUnit",
          value: obj.weightUnit,
          source: "voice",
          timestamp: now,
        });
      }
    }
    if (obj.ratePerUnit && obj.ratePerUnit > 0) {
      out.push({
        type: "SALE_FIELD_UPDATED",
        field: "ratePerUnit",
        value: String(obj.ratePerUnit),
        source: "voice",
        timestamp: now,
      });
    }
    if (typeof obj.amountReceived === "number" && obj.amountReceived > 0) {
      out.push({
        type: "SALE_PAYMENT_ADDED",
        payment: {
          id: `pay_llm_${Date.now()}`,
          amount: String(obj.amountReceived),
          mode: "cash",
          confirmed: false,
        },
        timestamp: now,
      });
    }
    return out;
  } catch {
    return [];
  }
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

    let base = runLocalVoiceOrchestration(parsed.data);
    if (base.events.length === 0) {
      const llmEvents = await extractWithSarvamFallback(parsed.data.transcript);
      if (llmEvents.length > 0) {
        let nextDraft = base.nextDraft;
        for (const ev of llmEvents) {
          nextDraft = applyTransactionEvent(nextDraft, ev);
        }
        const liveBreakdown =
          nextDraft.grossWeight?.value && nextDraft.ratePerUnit?.value
            ? reconcileSale({
                items: [
                  {
                    cropName: nextDraft.cropName?.value ?? "Crop Sale",
                    grossWeight: nextDraft.grossWeight.value,
                    weightUnit: nextDraft.weightUnit?.value ?? "quintal",
                    ratePerUnit: nextDraft.ratePerUnit.value,
                    rateUnit: nextDraft.rateUnit?.value ?? "quintal",
                  },
                ],
                deductions: nextDraft.deductions,
                payments: nextDraft.payments,
              })
            : base.liveBreakdown;
        base = {
          ...base,
          events: llmEvents,
          nextDraft,
          liveBreakdown,
          apmcAlerts: liveBreakdown?.apmcAlerts ?? base.apmcAlerts,
          weightCutPct: liveBreakdown?.weightCutPct ?? base.weightCutPct,
        };
      }
    }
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

    const sanityWarnings = checkDraftSanity({
      draft: base.nextDraft,
      rateCtx: mandiRateContext,
      breakdown: base.liveBreakdown,
      locale: base.detectedLocale,
    });

    const assistantReply = buildVoiceAssistantReply({
      locale: base.detectedLocale,
      breakdown: base.liveBreakdown,
      rateCtx: mandiRateContext,
      announceRate: base.announceRate,
      shouldPromptPhoto: base.shouldPromptReceiptPhoto,
      unitConversion: base.unitConversion,
      partialCropName: cropName,
      hasWeight: Boolean(base.nextDraft.grossWeight?.value),
      hasRate: Boolean(base.nextDraft.ratePerUnit?.value),
      hasPayment: base.nextDraft.payments.length > 0,
      sanityWarnings,
      isBreakEvenQuery: base.detectedIntent === "break_even",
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
      sanityWarnings,
      buyerQuestion: base.buyerQuestion,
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
