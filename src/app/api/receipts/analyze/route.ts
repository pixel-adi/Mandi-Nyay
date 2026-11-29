import { NextRequest, NextResponse } from "next/server";
import { SarvamReceiptExtractor } from "@/receipts/extractor";

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    const extractor = new SarvamReceiptExtractor();

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      const useDemo = formData.get("demo") === "true";
      const extraction = await extractor.extract(
        file instanceof File ? file : null,
        useDemo
      );
      return NextResponse.json({ extraction }, { status: 200 });
    }

    const body = (await request.json().catch(() => ({}))) as { demo?: boolean };
    const extraction = await extractor.extract(null, body.demo ?? true);
    return NextResponse.json({ extraction }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to analyze receipt." },
      { status: 500 }
    );
  }
}
