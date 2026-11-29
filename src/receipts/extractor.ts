export interface ExtractedReceiptFields {
  cropName?: string;
  grossWeight?: string;
  weightUnit?: "kg" | "quintal" | "tonne";
  ratePerUnit?: string;
  rateUnit?: "kg" | "quintal" | "tonne";
  transportDeduction?: string;
  totalPaid?: string;
}

export interface ReceiptExtractionResult {
  provider: "sarvam-document-intelligence" | "demo-fixture";
  confidence: number; // 0..1
  needsClarification: boolean;
  isDemoFixture: boolean;
  rawTextPreview: string;
  fields: ExtractedReceiptFields;
  notice?: string;
}

export interface ReceiptExtractor {
  extract(file: File | null, useDemo?: boolean): Promise<ReceiptExtractionResult>;
}

function parseReceiptText(text: string): ExtractedReceiptFields {
  const fields: ExtractedReceiptFields = {};

  if (/wheat|गेहूँ|गहू/i.test(text)) fields.cropName = "Wheat (गेहूँ)";
  else if (/soybean|सोयाबीन/i.test(text)) fields.cropName = "Soybean (सोयाबीन)";

  const wMatch = text.match(/(\d+(?:\.\d+)?)\s*(quintal|qtl|kg|tonne|क्विंटल|किलो)/i);
  if (wMatch) {
    fields.grossWeight = wMatch[1];
    const u = wMatch[2].toLowerCase();
    fields.weightUnit = /tonne/.test(u)
      ? "tonne"
      : /q|क्विंटल/.test(u)
        ? "quintal"
        : "kg";
  }

  const rMatch = text.match(/(?:rate|भाव|@)\s*₹?\s*(\d+(?:,\d+)*)/i);
  if (rMatch) {
    fields.ratePerUnit = rMatch[1].replace(/,/g, "");
    fields.rateUnit = fields.weightUnit ?? "quintal";
  }

  const tMatch = text.match(/(?:transport|bhada|भाड़ा)\s*[:\-]?\s*₹?\s*(\d+(?:,\d+)*)/i);
  if (tMatch) {
    fields.transportDeduction = tMatch[1].replace(/,/g, "");
  }

  const pMatch = text.match(/(?:paid|total|received|भुगतान)\s*[:\-]?\s*₹?\s*(\d+(?:,\d+)*)/i);
  if (pMatch) {
    fields.totalPaid = pMatch[1].replace(/,/g, "");
  }

  return fields;
}

export class SarvamReceiptExtractor implements ReceiptExtractor {
  async extract(
    file: File | null,
    useDemo = false
  ): Promise<ReceiptExtractionResult> {
    if (useDemo || !file) {
      return {
        provider: "demo-fixture",
        confidence: 0.92,
        needsClarification: false,
        isDemoFixture: true,
        rawTextPreview:
          "Mandi Parchi #402 | Crop: Wheat | Gross: 24.0 Quintal | Rate: ₹2,400/qtl | Transport: ₹2,000 | Paid: ₹53,000",
        fields: {
          cropName: "Wheat (गेहूँ)",
          grossWeight: "24",
          weightUnit: "quintal",
          ratePerUnit: "2400",
          rateUnit: "quintal",
          transportDeduction: "2000",
          totalPaid: "53000",
        },
        notice: "Explicit Demo Receipt Fixture (24 qtl on paper slip vs 25 qtl spoken).",
      };
    }

    const apiKey = process.env.SARVAM_API_KEY?.trim();
    if (!apiKey) {
      return {
        provider: "demo-fixture",
        confidence: 0.5,
        needsClarification: true,
        isDemoFixture: true,
        rawTextPreview: `Uploaded "${file.name}" (${Math.round(file.size / 1024)} KB). Sarvam API key not set on server.`,
        fields: {},
        notice:
          "Sarvam Document Intelligence key not set. Please enter or confirm fields manually.",
      };
    }

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("https://api.sarvam.ai/parse/parsepdf", {
        method: "POST",
        headers: {
          "api-subscription-key": apiKey,
        },
        body: formData,
      });

      if (!res.ok) {
        return {
          provider: "sarvam-document-intelligence",
          confidence: 0.35,
          needsClarification: true,
          isDemoFixture: false,
          rawTextPreview: `Uploaded "${file.name}" (${Math.round(file.size / 1024)} KB). OCR service returned HTTP ${res.status}.`,
          fields: {},
          notice:
            "Could not extract all fields automatically. Please verify values manually.",
        };
      }

      const data = (await res.json()) as { text?: string; markdown?: string };
      const text = data.text ?? data.markdown ?? "";
      const fields = parseReceiptText(text);
      const detectedCount = Object.keys(fields).length;

      return {
        provider: "sarvam-document-intelligence",
        confidence: detectedCount >= 3 ? 0.85 : 0.45,
        needsClarification: detectedCount < 3,
        isDemoFixture: false,
        rawTextPreview: text.slice(0, 400) || `Processed ${file.name}`,
        fields,
      };
    } catch {
      return {
        provider: "sarvam-document-intelligence",
        confidence: 0.3,
        needsClarification: true,
        isDemoFixture: false,
        rawTextPreview: `Uploaded "${file.name}". Network error reaching extraction service.`,
        fields: {},
        notice: "Extraction failed; please confirm receipt values manually.",
      };
    }
  }
}
