import { describe, expect, it } from "vitest";
import { compareReceiptWithDraft } from "./comparator";
import { createEmptyDraft } from "@/transactions/reducer";

describe("Receipt Comparator", () => {
  it("flags conflicts without overwriting farmer-confirmed figures", () => {
    const draft = createEmptyDraft("d1");
    draft.cropName = {
      value: "Wheat (गेहूँ)",
      confirmed: true,
      source: "manual",
    };
    draft.grossWeight = {
      value: "25",
      confirmed: true,
      source: "manual",
    };

    const comparisons = compareReceiptWithDraft(
      draft,
      {
        cropName: "Wheat (गेहूँ)",
        grossWeight: "24",
        ratePerUnit: "2400",
      },
      0.92
    );

    const weightRow = comparisons.find((c) => c.field === "grossWeight");
    expect(weightRow?.status).toBe("CONFLICT");
    expect(weightRow?.farmerValue).toBe("25");
    expect(weightRow?.farmerConfirmed).toBe(true);
    expect(weightRow?.receiptValue).toBe("24");

    const rateRow = comparisons.find((c) => c.field === "ratePerUnit");
    expect(rateRow?.status).toBe("NEW_DETECTED");
  });
});
