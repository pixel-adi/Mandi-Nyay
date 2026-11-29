import { NextRequest, NextResponse } from "next/server";

const DEFAULT_SARVAM_RUNTIME_BASE = "https://apps.sarvam.ai/api/app-runtime/";

/**
 * Secure server-side proxy for Sarvam Conv AI SDK's getSignedUrl() call.
 * Browser SDK sends GET /api/sarvam/orgs/:orgId/workspaces/:workspaceId/apps/:appId/url
 * without an API key; this route attaches SARVAM_API_KEY on the server.
 */
export async function GET(
  request: NextRequest,
  context: {
    params: Promise<{ orgId: string; workspaceId: string; appId: string }>;
  }
) {
  const apiKey = process.env.SARVAM_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "SARVAM_API_KEY is not configured on the server." },
      { status: 503 }
    );
  }

  const { orgId, workspaceId, appId } = await context.params;

  // Validate against configured app coordinates so proxy cannot be abused for arbitrary orgs
  if (
    orgId !== process.env.SARVAM_ORG_ID?.trim() ||
    workspaceId !== process.env.SARVAM_WORKSPACE_ID?.trim() ||
    appId !== process.env.SARVAM_APP_ID?.trim()
  ) {
    return NextResponse.json(
      { error: "Invalid Sarvam org/workspace/app identifier." },
      { status: 403 }
    );
  }

  const base =
    process.env.SARVAM_BASE_URL?.trim() || DEFAULT_SARVAM_RUNTIME_BASE;
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;

  const upstreamUrl = new URL(
    `orgs/${encodeURIComponent(orgId)}/workspaces/${encodeURIComponent(workspaceId)}/apps/${encodeURIComponent(appId)}/url`,
    normalizedBase
  );

  // Forward safe SDK query parameters (e.g. interaction_type, version)
  const interactionType = request.nextUrl.searchParams.get("interaction_type");
  const version = request.nextUrl.searchParams.get("version");
  if (interactionType) {
    upstreamUrl.searchParams.set("interaction_type", interactionType);
  }
  if (version) {
    upstreamUrl.searchParams.set("version", version);
  }

  try {
    const upstreamRes = await fetch(upstreamUrl.toString(), {
      method: "GET",
      headers: {
        "X-API-Key": apiKey,
      },
      cache: "no-store",
    });

    const bodyText = await upstreamRes.text();
    const contentType =
      upstreamRes.headers.get("content-type") || "application/json";

    return new NextResponse(bodyText, {
      status: upstreamRes.status,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to reach Sarvam runtime.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
