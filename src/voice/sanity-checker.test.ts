import { describe, expect, it } from "vitest";
import { checkDraftSanity } from "./sanity-checker";
import { createEmptyDraft } from "@/transactions/reducer";

describe("Zero-Hallucination Sanity Checker", () => {
  it("detects kg vs quintal weight confusion and suggests exact fix", () => {
    const draft = {
      ...createEmptyDraft(),
      grossWeight: { value: "2500", confirmed: false, source: "voice" as const },
      weightUnit: { value: "quintal" as const, confirmed: false, source: "voice" as const },
    };
    const res = checkDraftSanity({
      draft,
      rateCtx: null,
      breakdown: null,
      locale: "en",
    });
    expect(res[0]?.code).toBe("KG_VS_QUINTAL_WEIGHT");
    expect(res[0]?.fixTranscript).toBe("actually 25 quintal");
  });

  it("detects low per-quintal rate typo vs market modal price", () => {
    const draft = {
      ...createEmptyDraft(),
      ratePerUnit: { value: "24", confirmed: false, source: "voice" as const },
      rateUnit: { value: "quintal" as const, confirmed: false, source: "voice" as const },
    };
    const res = checkDraftSanity({
      draft,
      rateCtx: {
        mandiName: "Indore APMC",
        commodity: "Wheat",
        modalPrice: 2460,
        source: "benchmark",
      },
      breakdown: null,
      locale: "en",
    });
    expect(res[0]?.code).toBe("KG_VS_QUINTAL_RATE");
    expect(res[0]?.fixTranscript).toBe("actually rate 2400 per quintal");
  });
});
