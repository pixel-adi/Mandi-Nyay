import { connection, NextResponse } from "next/server";

export async function GET() {
  await connection();
  const sarvamConfigured = Boolean(
    process.env.SARVAM_API_KEY?.trim() &&
      process.env.SARVAM_ORG_ID?.trim() &&
      process.env.SARVAM_WORKSPACE_ID?.trim() &&
      process.env.SARVAM_APP_ID?.trim()
  );
  const dataGovConfigured = Boolean(process.env.DATA_GOV_API_KEY?.trim());

  return NextResponse.json(
    {
      ok: true,
      service: "mandi-nyay",
      sarvamConfigured,
      dataGovConfigured,
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
