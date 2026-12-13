function cleanEnvVal(raw: string | undefined): string | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) return undefined;
  const unquoted = trimmed.replace(/^['"]|['"]$/g, "").trim();
  return unquoted || undefined;
}

/**
 * Samvaad app-runtime key (apps.sarvam.ai) for live ConversationAgent calls.
 */
export function getSarvamApiKey(): string | undefined {
  return cleanEnvVal(process.env.SARVAM_API_KEY);
}

/**
 * Sarvam Developer API Subscription Key (dashboard.sarvam.ai) for REST TTS, STT, and sarvam-m.
 * Falls back to SARVAM_API_KEY when a single subscription key is used for both.
 */
export function getSarvamSubscriptionKey(): string | undefined {
  return (
    cleanEnvVal(process.env.SARVAM_SUBSCRIPTION_KEY) ??
    cleanEnvVal(process.env.SARVAM_DOC_API_KEY) ??
    cleanEnvVal(process.env.SARVAM_API_KEY)
  );
}
