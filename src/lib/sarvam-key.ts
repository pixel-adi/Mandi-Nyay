/**
 * Reads SARVAM_API_KEY safely, stripping accidental whitespace or surrounding quotes.
 */
export function getSarvamApiKey(): string | undefined {
  const raw = process.env.SARVAM_API_KEY?.trim();
  if (!raw) return undefined;
  const unquoted = raw.replace(/^['"]|['"]$/g, "").trim();
  return unquoted || undefined;
}
