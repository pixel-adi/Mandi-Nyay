import { describe, expect, it } from "vitest";
import { runLocalVoiceOrchestration } from "./local-orchestrator";

describe("Offline Local Voice Orchestrator", () => {
  it("computes full hisaab, APMC alerts, and Marathi reply with zero network", () => {
    const res = runLocalVoiceOrchestration({
      transcript: "40 mann soyabean 4500 mein becha, 50 kg kadta, 1200 hammali, 65k mile",
      locale: "mr",
    });

    expect(res.liveBreakdown?.expectedPayment).toBe("68550.00");
    expect(res.liveBreakdown?.difference).toBe("3550.00");
    expect(res.weightCutPct).toBe(3.1);
    expect(res.apmcAlerts.some((a) => a.code === "EXCESS_WEIGHT_CUT")).toBe(true);
    expect(res.mandiRateContext?.belowMsp).toBe(true);
    expect(res.assistantReply).toContain("₹68,550");
  });
});
