export type VoiceSessionState =
  | "disconnected"
  | "connecting"
  | "listening"
  | "speaking"
  | "muted"
  | "error";

export interface TranscriptEntry {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
}

export interface SarvamSessionConfigResponse {
  configured: boolean;
  orgId?: string;
  workspaceId?: string;
  appId?: string;
  proxyBaseUrl: string;
  missingKeys?: string[];
}
