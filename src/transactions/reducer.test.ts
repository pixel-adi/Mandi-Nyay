import { describe, expect, it } from "vitest";
import { applyTransactionEvent, createEmptyDraft } from "./reducer";

describe("Transaction Draft Reducer", () => {
  it("applies voice updates and preserves farmer-confirmed fields", () => {
    const now = "2026-11-30T00:30:00.000Z";
    let draft = createEmptyDraft("draft_1");

    // Voice sets cropName (unconfirmed)
    draft = applyTransactionEvent(draft, {
      type: "SALE_FIELD_UPDATED",
      field: "cropName",
      value: "Wheat (गेहूँ)",
      source: "voice",
      timestamp: now,
    });
    expect(draft.cropName?.value).toBe("Wheat (गेहूँ)");
    expect(draft.cropName?.confirmed).toBe(false);

    // Farmer confirms cropName manually
    draft = applyTransactionEvent(draft, {
      type: "SALE_FIELD_CONFIRMED",
      field: "cropName",
      timestamp: now,
    });
    expect(draft.cropName?.confirmed).toBe(true);

    // Subsequent voice or receipt update must NOT overwrite confirmed field
    draft = applyTransactionEvent(draft, {
      type: "SALE_FIELD_UPDATED",
      field: "cropName",
      value: "Soybean",
      source: "receipt",
      timestamp: now,
    });
    expect(draft.cropName?.value).toBe("Wheat (गेहूँ)");

    // Manual edit CAN update a confirmed field
    draft = applyTransactionEvent(draft, {
      type: "SALE_FIELD_UPDATED",
      field: "cropName",
      value: "Sharbati Wheat",
      source: "manual",
      timestamp: now,
    });
    expect(draft.cropName?.value).toBe("Sharbati Wheat");
    expect(draft.cropName?.confirmed).toBe(true);
  });
});
