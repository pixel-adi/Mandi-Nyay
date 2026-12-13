import { describe, expect, it } from "vitest";
import {
  detectVoiceIntent,
  extractAssistantSummarySync,
  extractEventsFromTranscript,
  extractUnitConversionQuery,
  normalizeIndianNumbers,
} from "./event-extractor";

describe("Off-script Voice Event Extractor", () => {
  it("normalizes Indian number shorthand and Hindi number words", () => {
    expect(normalizeIndianNumbers("pachis quintal sold for 50k")).toBe(
      "25 quintal sold for 50000"
    );
    expect(normalizeIndianNumbers("1.5 lakh mila")).toBe("150000 mila");
  });

  it("extracts regional units (mann/bori), flexible rates, and multiple deduction kinds", () => {
    const events = extractEventsFromTranscript(
      "40 mann soyabean 4500 mein becha, 50 kg kadta, 1200 hammali, 500 commission, 65k mile"
    );

    const crop = events.find((e) => e.type === "SALE_FIELD_UPDATED" && e.field === "cropName");
    const weight = events.find((e) => e.type === "SALE_FIELD_UPDATED" && e.field === "grossWeight");
    const unit = events.find((e) => e.type === "SALE_FIELD_UPDATED" && e.field === "weightUnit");
    const rate = events.find((e) => e.type === "SALE_FIELD_UPDATED" && e.field === "ratePerUnit");
    const payment = events.find((e) => e.type === "SALE_PAYMENT_ADDED");
    const deductions = events.filter((e) => e.type === "SALE_DEDUCTION_ADDED");

    expect(crop && "value" in crop ? crop.value : "").toBe("Soybean (सोयाबीन)");
    expect(weight && "value" in weight ? weight.value : "").toBe("1600");
    expect(unit && "value" in unit ? unit.value : "").toBe("kg");
    expect(rate && "value" in rate ? rate.value : "").toBe("4500");
    expect(payment && "payment" in payment ? payment.payment.amount : "").toBe("65000");
    expect(deductions.length).toBe(3);
  });

  it("detects voice navigation/action intents and unit conversion queries", () => {
    expect(detectVoiceIntent("Show buyer proof")).toBe("show_buyer");
    expect(detectVoiceIntent("Convert 40 mann to quintal")).toBe("convert_units");
    expect(extractUnitConversionQuery("Convert 40 mann to quintal")).toEqual({
      value: "40",
      fromUnit: "mann",
      toUnit: "quintal",
    });
  });

  it("extracts Marathi rates, Unicode digits, and bare-number rate replies", () => {
    const marathi = extractEventsFromTranscript("२५ क्विंटल गहू २४०० दराने विकले, ५३००० मिळाले");
    const rate1 = marathi.find((e) => e.type === "SALE_FIELD_UPDATED" && e.field === "ratePerUnit");
    const pay1 = marathi.find((e) => e.type === "SALE_PAYMENT_ADDED");
    expect(rate1 && "value" in rate1 ? rate1.value : "").toBe("2400");
    expect(pay1 && "payment" in pay1 ? pay1.payment.amount : "").toBe("53000");

    const bare = extractEventsFromTranscript("2400", {
      id: "d1",
      grossWeight: { value: "25", confirmed: false, source: "voice" },
      deductions: [],
      payments: [],
      updatedAt: "",
    });
    const rate2 = bare.find((e) => e.type === "SALE_FIELD_UPDATED" && e.field === "ratePerUnit");
    expect(rate2 && "value" in rate2 ? rate2.value : "").toBe("2400");
  });

  it("normalizes Devanagari multipliers (सौ, हज़ार, लाख) without ASCII \\b bug", () => {
    expect(normalizeIndianNumbers("24 सौ के भाव, 50 हज़ार मिले")).toBe(
      "2400 के भाव, 50000 मिले"
    );
    expect(normalizeIndianNumbers("दो हजार चार सौ के भाव")).toBe("2400 के भाव");

    const events = extractEventsFromTranscript(
      "25 क्विंटल गेहूँ 24 सौ के भाव से बेचा, 50 हज़ार रुपये नकद मिले"
    );
    const weight = events.find((e) => e.type === "SALE_FIELD_UPDATED" && e.field === "grossWeight");
    const rate = events.find((e) => e.type === "SALE_FIELD_UPDATED" && e.field === "ratePerUnit");
    const payment = events.find((e) => e.type === "SALE_PAYMENT_ADDED");

    expect(weight && "value" in weight ? weight.value : "").toBe("25");
    expect(rate && "value" in rate ? rate.value : "").toBe("2400");
    expect(payment && "payment" in payment ? payment.payment.amount : "").toBe("50000");
  });

  it("syncs assistant spoken Hindi reconciliation summary to exact live card numbers", () => {
    const assistantMsg =
      "देखिए भाई साहब, आपका हिसाब ये बनता है। पंद्रह क्विंटल सोयाबीन तीन हज़ार के भाव से बेचने पर, कटौती के बाद आपके कुल चौवालीस हज़ार पचास रुपये बनने चाहिए थे। आपको बीस हज़ार रुपये मिले हैं, तो अभी चौबीस हज़ार पचास रुपये और मिलने बाकी हैं।";
    const synced = extractAssistantSummarySync(assistantMsg);
    expect(synced).toEqual({
      cropName: "Soybean (सोयाबीन)",
      grossWeight: "15",
      weightUnit: "quintal",
      ratePerUnit: "3000",
      expectedPayment: 44050,
      totalReceived: 20000,
      difference: 24050,
    });
  });
});
