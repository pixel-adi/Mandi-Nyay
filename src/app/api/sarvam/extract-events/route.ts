import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { extractEventsFromTranscript } from "@/voice/event-extractor";

const ExtractRequestSchema = z.object({
  transcript: z.string().min(1).max(2000),
  role: z.enum(["user", "assistant"]).default("user"),
});

/**
 * Deterministic server-side structured-event mapper for Sarvam agent transcripts.
 */
export async function POST(request: NextRequest) {
  try {
    const json: unknown = await request.json();
    const parsed = ExtractRequestSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid transcript payload." },
        { status: 400 }
      );
    }

    const { transcript, role } = parsed.data;
    if (role !== "user") {
      return NextResponse.json({ events: [] });
    }

    return NextResponse.json({
      events: extractEventsFromTranscript(transcript),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to parse transcript events." },
      { status: 500 }
    );
  }
}
