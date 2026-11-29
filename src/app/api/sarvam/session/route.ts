import { connection, NextResponse } from "next/server";
import type { SarvamSessionConfigResponse } from "@/voice/types";

/**
 * Server-side Sarvam session readiness & configuration endpoint.
 * Never returns SARVAM_API_KEY to the browser.
 */
export async function GET() {
  await connection();
  const apiKey = process.env.SARVAM_API_KEY?.trim();
  const orgId = process.env.SARVAM_ORG_ID?.trim();
  const workspaceId = process.env.SARVAM_WORKSPACE_ID?.trim();
  const appId = process.env.SARVAM_APP_ID?.trim();

  const missingKeys: string[] = [];
  if (!apiKey) missingKeys.push("SARVAM_API_KEY");
  if (!orgId) missingKeys.push("SARVAM_ORG_ID");
  if (!workspaceId) missingKeys.push("SARVAM_WORKSPACE_ID");
  if (!appId) missingKeys.push("SARVAM_APP_ID");

  const payload: SarvamSessionConfigResponse =
    missingKeys.length === 0
      ? {
          configured: true,
          orgId,
          workspaceId,
          appId,
          proxyBaseUrl: "/api/sarvam/",
        }
      : {
          configured: false,
          proxyBaseUrl: "/api/sarvam/",
          missingKeys,
        };

  return NextResponse.json(payload, { status: 200 });
}
