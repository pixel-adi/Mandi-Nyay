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

function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseReceiptText(text: string): ExtractedReceiptFields {
  const fields: ExtractedReceiptFields = {};

  if (/wheat|गेहूँ|गेहूं|गहू/i.test(text)) fields.cropName = "Wheat (गेहूँ)";
  else if (/soybean|सोयाबीन/i.test(text)) fields.cropName = "Soybean (सोयाबीन)";
  else if (/cotton|कपास|कापूस/i.test(text)) fields.cropName = "Cotton (कपास)";
  else if (/onion|प्याज|कांदा/i.test(text)) fields.cropName = "Onion (प्याज)";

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

  const tMatch = text.match(/(?:transport|bhada|भाड़ा|भाडे)\s*[:\-]?\s*₹?\s*(\d+(?:,\d+)*)/i);
  if (tMatch) {
    fields.transportDeduction = tMatch[1].replace(/,/g, "");
  }

  const pMatch = text.match(
    /(?:paid|total|received|भुगतान|कुल योग|कुल रुपये|कुल)\s*[:\-]?\s*₹?\s*(\d+(?:,\d+)*)/i
  );
  if (pMatch) {
    fields.totalPaid = pMatch[1].replace(/,/g, "");
  }

  return fields;
}

interface SarvamDocAiResultsResponse {
  documents?: Array<{
    pages?: Array<{
      blocks?: Array<{
        text?: string;
      }>;
    }>;
  }>;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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

    const docKey =
      process.env.SARVAM_DOC_API_KEY?.trim() ||
      (process.env.SARVAM_API_KEY?.trim().startsWith("sk_samvaad_")
        ? ""
        : process.env.SARVAM_API_KEY?.trim() ?? "");

    if (!docKey) {
      return {
        provider: "demo-fixture",
        confidence: 0.5,
        needsClarification: true,
        isDemoFixture: true,
        rawTextPreview: `Uploaded "${file.name}" (${Math.round(file.size / 1024)} KB). Sarvam Document AI key not set on server.`,
        fields: {},
        notice:
          "Add SARVAM_DOC_API_KEY in .env.local to run live Sarvam Document Intelligence OCR, or enter values manually.",
      };
    }

    try {
      const formData = new FormData();
      formData.append("file", file);

      // 1. Start Sarvam Document AI parse job
      const startRes = await fetch("https://api.sarvam.ai/doc-ai/v1/job/parse", {
        method: "POST",
        headers: {
          "api-subscription-key": docKey,
        },
        body: formData,
      });

      if (!startRes.ok) {
        return {
          provider: "sarvam-document-intelligence",
          confidence: 0.35,
          needsClarification: true,
          isDemoFixture: false,
          rawTextPreview: `Uploaded "${file.name}" (${Math.round(file.size / 1024)} KB). OCR service returned HTTP ${startRes.status}.`,
          fields: {},
          notice:
            "Could not extract all fields automatically. Please verify values manually.",
        };
      }

      const startJson = (await startRes.json()) as { job_id?: string };
      const jobId = startJson.job_id;
      if (!jobId) {
        return {
          provider: "sarvam-document-intelligence",
          confidence: 0.35,
          needsClarification: true,
          isDemoFixture: false,
          rawTextPreview: `Uploaded "${file.name}". Missing job_id from Sarvam Document AI.`,
          fields: {},
        };
      }

      // 2. Poll job status until completed (max ~10s)
      let completed = false;
      for (let i = 0; i < 12; i++) {
        await sleep(800);
        const statusRes = await fetch(
          `https://api.sarvam.ai/doc-ai/v1/job/${encodeURIComponent(jobId)}/status`,
          {
            headers: { "api-subscription-key": docKey },
            cache: "no-store",
          }
        );
        if (!statusRes.ok) continue;
        const statusJson = (await statusRes.json()) as { status?: string };
        if (statusJson.status === "completed" || statusJson.status === "partially_completed") {
          completed = true;
          break;
        }
        if (statusJson.status === "failed" || statusJson.status === "rejected") {
          break;
        }
      }

      if (!completed) {
        return {
          provider: "sarvam-document-intelligence",
          confidence: 0.4,
          needsClarification: true,
          isDemoFixture: false,
          rawTextPreview: `Uploaded "${file.name}". OCR job timed out; please enter values manually.`,
          fields: {},
        };
      }

      // 3. Fetch parsed results
      const resultsRes = await fetch(
        `https://api.sarvam.ai/doc-ai/v1/job/${encodeURIComponent(jobId)}/results`,
        {
          headers: { "api-subscription-key": docKey },
          cache: "no-store",
        }
      );

      if (!resultsRes.ok) {
        return {
          provider: "sarvam-document-intelligence",
          confidence: 0.4,
          needsClarification: true,
          isDemoFixture: false,
          rawTextPreview: `Uploaded "${file.name}". Unable to download OCR results (HTTP ${resultsRes.status}).`,
          fields: {},
        };
      }

      const resultsJson = (await resultsRes.json()) as SarvamDocAiResultsResponse;
      const blocks =
        resultsJson.documents?.flatMap((doc) =>
          (doc.pages ?? []).flatMap((page) => page.blocks ?? [])
        ) ?? [];

      const plainText = stripHtmlTags(
        blocks.map((b) => b.text ?? "").join(" | ")
      );
      const fields = parseReceiptText(plainText);
      const detectedCount = Object.keys(fields).length;

      return {
        provider: "sarvam-document-intelligence",
        confidence: detectedCount >= 3 ? 0.88 : detectedCount >= 1 ? 0.65 : 0.45,
        needsClarification: detectedCount < 3,
        isDemoFixture: false,
        rawTextPreview: plainText.slice(0, 600) || `Processed ${file.name}`,
        fields,
        notice:
          detectedCount === 0
            ? "Text extracted, but crop/weight/rate fields were not found automatically. Please check the extracted text above."
            : undefined,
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
