"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { SarvamVoiceAdapter } from "./sarvam-adapter";
import { useTransactionDraft } from "@/transactions/transaction-provider";
import { useLocale } from "@/lib/i18n/locale-provider";
import { SPEECH_LANG_MAP } from "@/lib/i18n/speech-locale";
import type { reconcileSale } from "@/finance/engine";
type ReconciliationBreakdown = ReturnType<typeof reconcileSale>;
import type { VoiceMandiRateContext } from "@/app/api/voice/orchestrate/route";
import type { TransactionEvent } from "@/transactions/events";
import type {
  SarvamSessionConfigResponse,
  TranscriptEntry,
  VoiceSessionState,
} from "./types";

interface VoiceContextValue {
  state: VoiceSessionState;
  audioLevel: number;
  isMuted: boolean;
  transcripts: TranscriptEntry[];
  errorMessage: string | null;
  isConfigured: boolean | null;
  liveBreakdown: ReconciliationBreakdown | null;
  mandiRateContext: VoiceMandiRateContext | null;
  shouldPromptReceiptPhoto: boolean;
  weightCutPct: number;
  latestAssistantReply: string | null;
  autoSaveRequested: boolean;
  clearAutoSaveFlag: () => void;
  startSession: () => Promise<void>;
  stopSession: () => Promise<void>;
  toggleMute: () => void;
  clearTranscripts: () => void;
  simulateUserTranscript: (content: string) => void;
}

const VoiceContext = createContext<VoiceContextValue | null>(null);

export function VoiceAgentProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<VoiceSessionState>("disconnected");
  const [audioLevel, setAudioLevel] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isConfigured, setIsConfigured] = useState<boolean | null>(null);

  const { locale } = useLocale();
  const { draft, dispatchEvents } = useTransactionDraft();
  const adapterRef = useRef<SarvamVoiceAdapter | null>(null);

  const [liveBreakdown, setLiveBreakdown] =
    useState<ReconciliationBreakdown | null>(null);
  const [mandiRateContext, setMandiRateContext] =
    useState<VoiceMandiRateContext | null>(null);
  const [shouldPromptReceiptPhoto, setShouldPromptReceiptPhoto] =
    useState(false);
  const [weightCutPct, setWeightCutPct] = useState(0);
  const [latestAssistantReply, setLatestAssistantReply] = useState<string | null>(
    null
  );
  const [autoSaveRequested, setAutoSaveRequested] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/sarvam/session")
      .then((res) => res.json())
      .then((data: SarvamSessionConfigResponse) => {
        if (active) setIsConfigured(data.configured);
      })
      .catch(() => {
        if (active) setIsConfigured(false);
      });

    return () => {
      active = false;
      void adapterRef.current?.stop();
    };
  }, []);

  const appendTranscript = useCallback(
    (role: "user" | "assistant", content: string) => {
      setTranscripts((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role,
          content,
          timestamp: new Date().toISOString(),
        },
      ]);

      if (role === "user") {
        fetch("/api/voice/orchestrate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transcript: content, locale, draft }),
        })
          .then((res) => res.json())
          .then(
            (data: {
              events?: TransactionEvent[];
              liveBreakdown?: ReconciliationBreakdown | null;
              mandiRateContext?: VoiceMandiRateContext | null;
              shouldPromptReceiptPhoto?: boolean;
              weightCutPct?: number;
              assistantReply?: string;
              detectedIntent?: string;
            }) => {
              if (data.events && data.events.length > 0) {
                dispatchEvents(data.events);
              }
              if (data.liveBreakdown !== undefined) {
                setLiveBreakdown(data.liveBreakdown);
              }
              if (data.mandiRateContext !== undefined) {
                setMandiRateContext(data.mandiRateContext);
              }
              if (typeof data.shouldPromptReceiptPhoto === "boolean") {
                setShouldPromptReceiptPhoto(data.shouldPromptReceiptPhoto);
              }
              if (typeof data.weightCutPct === "number") {
                setWeightCutPct(data.weightCutPct);
              }
              if (data.assistantReply) {
                setLatestAssistantReply(data.assistantReply);
                setTranscripts((prev) => [
                  ...prev,
                  {
                    id: `${Date.now()}-ai-${Math.random().toString(36).slice(2, 6)}`,
                    role: "assistant",
                    content: data.assistantReply!,
                    timestamp: new Date().toISOString(),
                  },
                ]);

                // Read aloud in regional language when live Sarvam stream isn't active
                if (
                  state === "disconnected" &&
                  typeof window !== "undefined" &&
                  "speechSynthesis" in window
                ) {
                  const u = new SpeechSynthesisUtterance(data.assistantReply);
                  u.lang = SPEECH_LANG_MAP[locale] ?? "hi-IN";
                  u.rate = 0.95;
                  window.speechSynthesis.cancel();
                  window.speechSynthesis.speak(u);
                }
              }
              if (data.detectedIntent === "save" && data.liveBreakdown) {
                setAutoSaveRequested(true);
              }
            }
          )
          .catch(() => {
            // Non-blocking: transcript remains visible even if orchestration fails
          });
      }
    },
    [dispatchEvents, draft, locale, state]
  );

  const startSession = useCallback(async () => {
    setErrorMessage(null);
    setState("connecting");

    try {
      const res = await fetch("/api/sarvam/session");
      const cfg = (await res.json()) as SarvamSessionConfigResponse;
      setIsConfigured(cfg.configured);

      if (!cfg.configured || !cfg.orgId || !cfg.workspaceId || !cfg.appId) {
        setState("error");
        setErrorMessage(
          "Sarvam server credentials are not configured yet. Add SARVAM_API_KEY, SARVAM_ORG_ID, SARVAM_WORKSPACE_ID, and SARVAM_APP_ID to .env.local."
        );
        return;
      }

      if (!adapterRef.current) {
        adapterRef.current = new SarvamVoiceAdapter();
      }

      await adapterRef.current.start(
        {
          orgId: cfg.orgId,
          workspaceId: cfg.workspaceId,
          appId: cfg.appId,
          proxyBaseUrl: cfg.proxyBaseUrl,
          userIdentifier: `farmer_${Date.now()}`,
        },
        {
          onStateChange: (next) => {
            setState(next);
            if (next === "disconnected" || next === "error") {
              setIsMuted(false);
              setAudioLevel(0);
            }
          },
          onTranscript: appendTranscript,
          onAudioLevel: setAudioLevel,
          onServerEvent: (ev) => {
            const raw = ev as unknown as Record<string, unknown>;
            const evType = String(raw.type ?? raw.event_type ?? "");
            if (evType.includes("tool_call")) {
              const payloadStr = JSON.stringify(raw).toLowerCase();
              if (
                payloadStr.includes("parchi") ||
                payloadStr.includes("receipt") ||
                payloadStr.includes("shortfall")
              ) {
                setShouldPromptReceiptPhoto(true);
              }
            }
          },
          onError: (msg) => setErrorMessage(msg),
        }
      );
    } catch (err) {
      setState("error");
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to initialize voice session."
      );
    }
  }, [appendTranscript]);

  const stopSession = useCallback(async () => {
    await adapterRef.current?.stop();
    setIsMuted(false);
    setAudioLevel(0);
    setState("disconnected");
  }, []);

  const toggleMute = useCallback(() => {
    if (!adapterRef.current) return;
    const nextMuted = adapterRef.current.toggleMute();
    setIsMuted(nextMuted);
    setState(nextMuted ? "muted" : "listening");
  }, []);

  const clearTranscripts = useCallback(() => {
    setTranscripts([]);
    setLiveBreakdown(null);
    setMandiRateContext(null);
    setShouldPromptReceiptPhoto(false);
    setWeightCutPct(0);
    setLatestAssistantReply(null);
    setAutoSaveRequested(false);
  }, []);

  const clearAutoSaveFlag = useCallback(() => {
    setAutoSaveRequested(false);
  }, []);

  const simulateUserTranscript = useCallback(
    (content: string) => {
      appendTranscript("user", content);
    },
    [appendTranscript]
  );

  return (
    <VoiceContext.Provider
      value={{
        state,
        audioLevel,
        isMuted,
        transcripts,
        errorMessage,
        isConfigured,
        liveBreakdown,
        mandiRateContext,
        shouldPromptReceiptPhoto,
        weightCutPct,
        latestAssistantReply,
        autoSaveRequested,
        clearAutoSaveFlag,
        startSession,
        stopSession,
        toggleMute,
        clearTranscripts,
        simulateUserTranscript,
      }}
    >
      {children}
    </VoiceContext.Provider>
  );
}

export function useVoiceAgent() {
  const ctx = useContext(VoiceContext);
  if (!ctx) {
    throw new Error("useVoiceAgent must be used within a VoiceAgentProvider");
  }
  return ctx;
}
