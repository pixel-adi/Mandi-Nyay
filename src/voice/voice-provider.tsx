"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { SarvamVoiceAdapter } from "./sarvam-adapter";
import { useTransactionDraft } from "@/transactions/transaction-provider";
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

  const { dispatchEvents } = useTransactionDraft();
  const adapterRef = useRef<SarvamVoiceAdapter | null>(null);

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
        fetch("/api/sarvam/extract-events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transcript: content, role }),
        })
          .then((res) => res.json())
          .then((data: { events?: TransactionEvent[] }) => {
            if (data.events && data.events.length > 0) {
              dispatchEvents(data.events);
            }
          })
          .catch(() => {
            // Non-blocking: transcript remains visible even if extraction fails
          });
      }
    },
    [dispatchEvents]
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
