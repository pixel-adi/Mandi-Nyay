"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { SarvamVoiceAdapter } from "./sarvam-adapter";
import { useTransactionDraft } from "@/transactions/transaction-provider";
import { useLocale } from "@/lib/i18n/locale-provider";
import { type Locale } from "@/lib/i18n/dictionaries";
import { SPEECH_LANG_MAP } from "@/lib/i18n/speech-locale";
import { pickNaturalVoice } from "@/lib/i18n/tts-client";
import { loadLocalSales, type SavedSaleRecord } from "@/db/local-history";
import { formatINRCompact } from "@/lib/finance/format-inr";
import type { SaleDraft, TransactionEvent } from "@/transactions/events";
import { applyTransactionEvent, createEmptyDraft } from "@/transactions/reducer";
import { reconcileSale } from "@/finance/engine";
import {
  findMandiById,
  getDefaultMandiForLocale,
  matchBenchmarkRateForCrop,
} from "@/lib/rates/mandi-rates";
import { getStoredMandiId } from "@/lib/rates/selected-mandi";
import { applyMspComparison, runLocalVoiceOrchestration } from "./local-orchestrator";
import { extractAssistantSummarySync } from "./event-extractor";
import { detectConversationLocale } from "./conversation-locale";
import { getVoiceCardCopy } from "@/lib/i18n/voice-card-copy";
import type { SanitySuggestion } from "./sanity-checker";
import type { ApmcAlert } from "@/finance/types";
import type {
  VoiceMandiRateContext,
  VoiceUnitConversionResult,
} from "@/app/api/voice/orchestrate/route";
import type {
  SarvamSessionConfigResponse,
  TranscriptEntry,
  VoiceSessionState,
} from "./types";

type ReconciliationBreakdown = ReturnType<typeof reconcileSale>;

export interface SavedVoiceChat {
  id: string;
  title: string;
  updatedAt: string;
  transcripts: TranscriptEntry[];
  draft?: SaleDraft;
  liveBreakdown?: ReconciliationBreakdown | null;
  mandiRateContext?: VoiceMandiRateContext | null;
  unitConversion?: VoiceUnitConversionResult | null;
  apmcAlerts?: ApmcAlert[];
  weightCutPct?: number;
  outcomeLabel?: string;
}

interface BrowserSpeechRecognitionResultEvent {
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((ev: BrowserSpeechRecognitionResultEvent) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const VOICE_CHATS_KEY = "mandi_nyay_voice_chats_v1";

interface VoiceContextValue {
  state: VoiceSessionState;
  audioLevel: number;
  isMuted: boolean;
  usingFallbackMic: boolean;
  interimTranscript: string;
  transcripts: TranscriptEntry[];
  savedChats: SavedVoiceChat[];
  activeChatId: string;
  errorMessage: string | null;
  isConfigured: boolean | null;
  liveBreakdown: ReconciliationBreakdown | null;
  mandiRateContext: VoiceMandiRateContext | null;
  unitConversion: VoiceUnitConversionResult | null;
  apmcAlerts: ApmcAlert[];
  sanityWarnings: SanitySuggestion[];
  buyerQuestion: string | null;
  languageSwitchedLabel: string | null;
  shouldPromptReceiptPhoto: boolean;
  weightCutPct: number;
  latestAssistantReply: string | null;
  autoSaveRequested: boolean;
  showBuyerRequested: boolean;
  navigateTarget: string | null;
  clearAutoSaveFlag: () => void;
  clearShowBuyerFlag: () => void;
  clearNavigateTarget: () => void;
  startSession: () => Promise<void>;
  stopSession: () => Promise<void>;
  toggleMute: () => void;
  clearTranscripts: () => void;
  startNewChat: () => void;
  loadChat: (chatId: string) => void;
  deleteChat: (chatId: string) => void;
  seedChatFromSale: (sale: SavedSaleRecord) => void;
  refreshBreakdownFromDraft: (nextDraft: SaleDraft) => void;
  speakText: (text: string, overrideLocale?: Locale) => void;
  simulateUserTranscript: (content: string) => void;
}

const VoiceContext = createContext<VoiceContextValue | null>(null);

export function VoiceAgentProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<VoiceSessionState>("disconnected");
  const [audioLevel, setAudioLevel] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [usingFallbackMic, setUsingFallbackMic] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [savedChats, setSavedChats] = useState<SavedVoiceChat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string>("chat_current");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isConfigured, setIsConfigured] = useState<boolean | null>(null);

  const { locale, setLocale } = useLocale();
  const { draft, dispatchEvents, resetDraft } = useTransactionDraft();
  const draftRef = useRef(draft);
  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  const adapterRef = useRef<SarvamVoiceAdapter | null>(null);
  const isLiveSarvamRef = useRef(false);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const isSpeakingFallbackRef = useRef(false);

  const [liveBreakdown, setLiveBreakdown] =
    useState<ReconciliationBreakdown | null>(null);
  const [mandiRateContext, setMandiRateContext] =
    useState<VoiceMandiRateContext | null>(null);
  const [unitConversion, setUnitConversion] =
    useState<VoiceUnitConversionResult | null>(null);
  const [apmcAlerts, setApmcAlerts] = useState<ApmcAlert[]>([]);
  const [sanityWarnings, setSanityWarnings] = useState<SanitySuggestion[]>([]);
  const [buyerQuestion, setBuyerQuestion] = useState<string | null>(null);
  const [languageSwitchedLabel, setLanguageSwitchedLabel] = useState<string | null>(null);
  const langToastTimerRef = useRef<number | null>(null);
  const [shouldPromptReceiptPhoto, setShouldPromptReceiptPhoto] =
    useState(false);
  const [weightCutPct, setWeightCutPct] = useState(0);
  const [latestAssistantReply, setLatestAssistantReply] = useState<string | null>(
    null
  );
  const [autoSaveRequested, setAutoSaveRequested] = useState(false);
  const [showBuyerRequested, setShowBuyerRequested] = useState(false);
  const [navigateTarget, setNavigateTarget] = useState<string | null>(null);

  const stopFallbackAudio = useCallback(() => {
    isSpeakingFallbackRef.current = false;
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakText = useCallback(
    (text: string, overrideLocale?: Locale) => {
      if (typeof window === "undefined") return;
      // Never talk over an active Sarvam Samvaad voice call
      if (isLiveSarvamRef.current) return;

      const activeLoc = overrideLocale ?? locale;
      stopFallbackAudio();
      isSpeakingFallbackRef.current = true;
      // Pause browser mic while speaking so speaker output never loops back into STT
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore if already stopped
      }

      const finishSpeaking = () => {
        isSpeakingFallbackRef.current = false;
      };

      fetch("/api/sarvam/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.slice(0, 450), locale: activeLoc }),
      })
        .then((res) => res.json())
        .then((data: { audioBase64?: string; fallback?: boolean }) => {
          if (isLiveSarvamRef.current) {
            finishSpeaking();
            return;
          }
          if (data.audioBase64 && !data.fallback) {
            const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
            audioElRef.current = audio;
            audio.onended = finishSpeaking;
            audio.onerror = finishSpeaking;
            void audio.play().catch(finishSpeaking);
            return;
          }
          if ("speechSynthesis" in window) {
            const langCode = SPEECH_LANG_MAP[activeLoc] ?? "hi-IN";
            const u = new SpeechSynthesisUtterance(text);
            u.lang = langCode;
            const voice = pickNaturalVoice(langCode);
            if (voice) u.voice = voice;
            u.rate = 0.96;
            u.onend = finishSpeaking;
            u.onerror = finishSpeaking;
            window.speechSynthesis.speak(u);
          } else {
            finishSpeaking();
          }
        })
        .catch(() => {
          if (!isLiveSarvamRef.current && "speechSynthesis" in window) {
            const langCode = SPEECH_LANG_MAP[activeLoc] ?? "hi-IN";
            const u = new SpeechSynthesisUtterance(text);
            u.lang = langCode;
            const voice = pickNaturalVoice(langCode);
            if (voice) u.voice = voice;
            u.rate = 0.96;
            u.onend = finishSpeaking;
            u.onerror = finishSpeaking;
            window.speechSynthesis.speak(u);
          } else {
            finishSpeaking();
          }
        });
    },
    [locale, stopFallbackAudio]
  );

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
      recognitionRef.current?.stop();
      if (audioElRef.current) audioElRef.current.pause();
    };
  }, []);

  const clearTranscripts = useCallback(() => {
    setTranscripts([]);
    setLiveBreakdown(null);
    setMandiRateContext(null);
    setUnitConversion(null);
    setApmcAlerts([]);
    setSanityWarnings([]);
    setBuyerQuestion(null);
    setShouldPromptReceiptPhoto(false);
    setWeightCutPct(0);
    setLatestAssistantReply(null);
    setAutoSaveRequested(false);
    setShowBuyerRequested(false);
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

      const switchedLocale = detectConversationLocale(content, role, locale);
      const effectiveLocale = switchedLocale ?? locale;
      if (switchedLocale) {
        setLocale(switchedLocale);
        setLanguageSwitchedLabel(getVoiceCardCopy(switchedLocale).languageBadge);
        if (typeof window !== "undefined") {
          if (langToastTimerRef.current) {
            window.clearTimeout(langToastTimerRef.current);
          }
          langToastTimerRef.current = window.setTimeout(() => {
            setLanguageSwitchedLabel(null);
          }, 3500);
        }
      }

      if (role === "user") {
        const applyOrchestrationResult = (data: {
          events?: TransactionEvent[];
          nextDraft?: typeof draftRef.current;
          liveBreakdown?: ReconciliationBreakdown | null;
          mandiRateContext?: VoiceMandiRateContext | null;
          unitConversion?: VoiceUnitConversionResult | null;
          apmcAlerts?: ApmcAlert[];
          sanityWarnings?: SanitySuggestion[];
          buyerQuestion?: string;
          shouldPromptReceiptPhoto?: boolean;
          weightCutPct?: number;
          assistantReply?: string;
          detectedIntent?: string;
          detectedLocale?: Locale;
        }) => {
          const prevCrop = draftRef.current.cropName?.value;
          const incomingCropEv = data.events?.find(
            (ev) => ev.type === "SALE_FIELD_UPDATED" && ev.field === "cropName"
          );
          if (
            incomingCropEv &&
            "value" in incomingCropEv &&
            prevCrop &&
            incomingCropEv.value !== prevCrop
          ) {
            resetDraft();
          }
          if (data.nextDraft) {
            draftRef.current = data.nextDraft;
          }
          if (data.events && data.events.length > 0) {
            dispatchEvents(data.events);
          }
          if (data.liveBreakdown !== undefined) {
            setLiveBreakdown(data.liveBreakdown);
          }
          if (data.mandiRateContext !== undefined) {
            setMandiRateContext(data.mandiRateContext);
          }
          if (data.unitConversion !== undefined) {
            setUnitConversion(data.unitConversion);
          }
          if (Array.isArray(data.apmcAlerts)) {
            setApmcAlerts(data.apmcAlerts);
          }
          if (Array.isArray(data.sanityWarnings)) {
            setSanityWarnings(data.sanityWarnings);
          }
          setBuyerQuestion(data.buyerQuestion ?? null);
          if (typeof data.shouldPromptReceiptPhoto === "boolean") {
            setShouldPromptReceiptPhoto(data.shouldPromptReceiptPhoto);
          }
          if (typeof data.weightCutPct === "number") {
            setWeightCutPct(data.weightCutPct);
          }
          if (data.detectedIntent === "save" && data.liveBreakdown) {
            setAutoSaveRequested(true);
          }
          if (data.detectedIntent === "show_buyer") {
            setShowBuyerRequested(true);
          }
          if (data.detectedIntent === "open_history") {
            setNavigateTarget("/history");
          }
          if (data.detectedIntent === "open_rates") {
            setNavigateTarget("/rates");
          }
          if (data.detectedIntent === "reset") {
            clearTranscripts();
            return;
          }
          if (data.detectedIntent === "query_pending") {
            const sales = loadLocalSales();
            let pendingSum = 0;
            let caughtSum = 0;
            let pendingCount = 0;
            for (const s of sales) {
              const diff = Number(s.breakdown.difference || 0);
              if (diff > 1 && s.breakdown.outcome !== "MATCHED") {
                pendingCount += 1;
                pendingSum += diff;
              }
              if (s.breakdown.outcome === "UNEXPLAINED_SHORTFALL") {
                caughtSum += diff;
              }
            }
            const activeLoc = data.detectedLocale ?? locale;
            const ledgerReply =
              activeLoc === "hi"
                ? `आपके खाते में ${pendingCount} पर्चियों के ${formatINRCompact(pendingSum)} बाकी हैं और कुल ${formatINRCompact(caughtSum)} के अंतर पकड़े गए हैं।`
                : `You have ${pendingCount} pending receipts totaling ${formatINRCompact(pendingSum)}, with ${formatINRCompact(caughtSum)} in shortfalls caught.`;
            setTranscripts((prev) => [
              ...prev,
              {
                id: `${Date.now()}-ledger`,
                role: "assistant",
                content: ledgerReply,
                timestamp: new Date().toISOString(),
              },
            ]);
            speakText(ledgerReply, activeLoc);
            return;
          }

          if (data.assistantReply && !isLiveSarvamRef.current) {
            const activeLoc = data.detectedLocale ?? locale;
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
            speakText(data.assistantReply, activeLoc);
          }
        };

        if (typeof navigator !== "undefined" && !navigator.onLine) {
          applyOrchestrationResult(
            runLocalVoiceOrchestration({
              transcript: content,
              locale: effectiveLocale,
              mandiId: getStoredMandiId(),
              draft: draftRef.current,
            })
          );
          return;
        }

        fetch("/api/voice/orchestrate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            transcript: content,
            locale: effectiveLocale,
            mandiId: getStoredMandiId(),
            draft: draftRef.current,
          }),
        })
          .then((res) => {
            if (!res.ok) throw new Error("Orchestrate API error");
            return res.json();
          })
          .then(applyOrchestrationResult)
          .catch(() => {
            // Seamless zero-lag offline fallback
            applyOrchestrationResult(
              runLocalVoiceOrchestration({
                transcript: content,
                locale: effectiveLocale,
                mandiId: getStoredMandiId(),
                draft: draftRef.current,
              })
            );
          });
      } else if (role === "assistant") {
        const synced = extractAssistantSummarySync(content);
        if (synced) {
          const now = new Date().toISOString();
          const syncEvents: TransactionEvent[] = [];
          if (synced.cropName) {
            syncEvents.push({
              type: "SALE_FIELD_UPDATED",
              field: "cropName",
              value: synced.cropName,
              source: "voice",
              timestamp: now,
            });
          }
          if (synced.grossWeight) {
            syncEvents.push({
              type: "SALE_FIELD_UPDATED",
              field: "grossWeight",
              value: synced.grossWeight,
              source: "voice",
              timestamp: now,
            });
          }
          if (synced.weightUnit) {
            syncEvents.push({
              type: "SALE_FIELD_UPDATED",
              field: "weightUnit",
              value: synced.weightUnit,
              source: "voice",
              timestamp: now,
            });
          }
          if (synced.ratePerUnit) {
            syncEvents.push({
              type: "SALE_FIELD_UPDATED",
              field: "ratePerUnit",
              value: synced.ratePerUnit,
              source: "voice",
              timestamp: now,
            });
          }
          syncEvents.push({
            type: "SALE_PAYMENT_ADDED",
            payment: {
              id: `pay_sync_${Date.now()}`,
              amount: String(synced.totalReceived),
              mode: "cash",
              confirmed: false,
            },
            replace: true,
            timestamp: now,
          });

          let updatedDraft = draftRef.current;
          for (const ev of syncEvents) {
            updatedDraft = applyTransactionEvent(updatedDraft, ev);
          }
          draftRef.current = updatedDraft;
          dispatchEvents(syncEvents);

          setLiveBreakdown((prev) => ({
            outcome: synced.difference > 1 ? "UNEXPLAINED_SHORTFALL" : "MATCHED",
            grossAmount:
              prev?.grossAmount ?? synced.expectedPayment.toFixed(2),
            quantityDeductionAmount: prev?.quantityDeductionAmount ?? "0.00",
            monetaryDeductionAmount: prev?.monetaryDeductionAmount ?? "0.00",
            expectedPayment: synced.expectedPayment.toFixed(2),
            totalReceived: synced.totalReceived.toFixed(2),
            pendingPromisedAmount: "0.00",
            difference: synced.difference.toFixed(2),
            effectiveWeightKg: prev?.effectiveWeightKg ?? "0.00",
            warnings: prev?.warnings ?? [],
            missingFields: [],
          }));

          const cropForBench = synced.cropName ?? updatedDraft.cropName?.value;
          if (cropForBench) {
            const mandi =
              findMandiById(getStoredMandiId()) ?? getDefaultMandiForLocale(locale);
            const bench = matchBenchmarkRateForCrop(cropForBench, mandi.id);
            if (bench) {
              setMandiRateContext(
                applyMspComparison(
                  {
                    mandiName: mandi.name,
                    commodity: bench.commodity,
                    modalPrice: bench.modalPrice,
                    mspFloor: bench.mspFloor,
                    source: "benchmark",
                  },
                  updatedDraft
                )
              );
            }
          }
        }
      }
    },
    [clearTranscripts, dispatchEvents, locale, resetDraft, setLocale, speakText]
  );

  const startBrowserMicFallback = useCallback((): boolean => {
    if (typeof window === "undefined") return false;
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const Rec = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!Rec) return false;

    try {
      recognitionRef.current?.stop();
      const rec = new Rec();
      rec.lang = SPEECH_LANG_MAP[locale] ?? "hi-IN";
      rec.interimResults = true;
      rec.continuous = false;

      rec.onresult = (ev) => {
        const last = ev.results?.[ev.results.length - 1];
        const text = last?.[0]?.transcript?.trim() ?? "";
        if (!text) return;
        if (last?.isFinal) {
          setInterimTranscript("");
          appendTranscript("user", text);
        } else {
          setInterimTranscript(text);
        }
      };
      rec.onerror = () => {
        setInterimTranscript("");
        setUsingFallbackMic(false);
        setState("disconnected");
      };
      rec.onend = () => {
        setInterimTranscript("");
        setUsingFallbackMic(false);
        setState("disconnected");
      };

      recognitionRef.current = rec;
      isLiveSarvamRef.current = false;
      setUsingFallbackMic(true);
      setErrorMessage(null);
      setState("listening");
      rec.start();
      return true;
    } catch {
      return false;
    }
  }, [appendTranscript, locale]);

  const startSession = useCallback(async () => {
    setErrorMessage(null);
    stopFallbackAudio();

    // Starting a brand-new conversation (no prior messages) must clear any stale draft
    // left over in sessionStorage from /review, /reconcile, or an earlier crop.
    if (transcripts.length === 0) {
      resetDraft();
      draftRef.current = createEmptyDraft(`draft_${Date.now()}`);
      setLiveBreakdown(null);
      setMandiRateContext(null);
      setUnitConversion(null);
      setApmcAlerts([]);
      setSanityWarnings([]);
      setBuyerQuestion(null);
      setShouldPromptReceiptPhoto(false);
      setWeightCutPct(0);
    }

    setState("connecting");

    try {
      const res = await fetch("/api/sarvam/session");
      const cfg = (await res.json()) as SarvamSessionConfigResponse;
      setIsConfigured(cfg.configured);

      if (!cfg.configured || !cfg.orgId || !cfg.workspaceId || !cfg.appId) {
        if (startBrowserMicFallback()) return;
        setState("error");
        setErrorMessage(
          "Voice mic unavailable in this browser. Type below or tap a sample phrase."
        );
        return;
      }

      if (!adapterRef.current) {
        adapterRef.current = new SarvamVoiceAdapter();
      }

      isLiveSarvamRef.current = true;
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
            if (next === "error") {
              isLiveSarvamRef.current = false;
              if (startBrowserMicFallback()) return;
            }
            if (next === "disconnected") {
              isLiveSarvamRef.current = false;
            }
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
          onError: (msg) => {
            isLiveSarvamRef.current = false;
            if (!startBrowserMicFallback()) {
              setErrorMessage(msg);
            }
          },
        }
      );
    } catch (err) {
      isLiveSarvamRef.current = false;
      if (startBrowserMicFallback()) return;
      setState("error");
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to initialize voice session."
      );
    }
  }, [appendTranscript, resetDraft, startBrowserMicFallback, stopFallbackAudio, transcripts.length]);

  const stopSession = useCallback(async () => {
    isLiveSarvamRef.current = false;
    setUsingFallbackMic(false);
    stopFallbackAudio();
    recognitionRef.current?.stop();
    await adapterRef.current?.stop();
    setIsMuted(false);
    setAudioLevel(0);
    setState("disconnected");
  }, [stopFallbackAudio]);

  const toggleMute = useCallback(() => {
    if (!adapterRef.current) return;
    const nextMuted = adapterRef.current.toggleMute();
    setIsMuted(nextMuted);
    setState(nextMuted ? "muted" : "listening");
  }, []);

  useEffect(() => {
    const tId = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(VOICE_CHATS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as SavedVoiceChat[];
          if (Array.isArray(parsed)) setSavedChats(parsed);
        }
        setActiveChatId(`chat_${Date.now()}`);
      } catch {
        // Ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(tId);
  }, []);

  useEffect(() => {
    if (transcripts.length === 0 || activeChatId === "chat_current") return;
    const firstUser = transcripts.find((t) => t.role === "user")?.content;
    const title = firstUser
      ? firstUser.slice(0, 42) + (firstUser.length > 42 ? "…" : "")
      : "Voice Hisaab";
    const diffNum = liveBreakdown ? Number(liveBreakdown.difference) : 0;
    const outcomeLabel = liveBreakdown
      ? liveBreakdown.outcome === "MATCHED"
        ? "Matched"
        : diffNum > 1
          ? `${formatINRCompact(diffNum)} Due`
          : formatINRCompact(liveBreakdown.expectedPayment)
      : undefined;
    const entry: SavedVoiceChat = {
      id: activeChatId,
      title,
      updatedAt: new Date().toISOString(),
      transcripts,
      draft: draftRef.current,
      liveBreakdown,
      mandiRateContext,
      unitConversion,
      apmcAlerts,
      weightCutPct,
      outcomeLabel,
    };
    const tId = window.setTimeout(() => {
      setSavedChats((prev) => {
        const next = [entry, ...prev.filter((c) => c.id !== activeChatId)].slice(0, 15);
        try {
          window.localStorage.setItem(VOICE_CHATS_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota errors
        }
        return next;
      });
    }, 0);
    return () => window.clearTimeout(tId);
  }, [
    transcripts,
    activeChatId,
    liveBreakdown,
    mandiRateContext,
    unitConversion,
    apmcAlerts,
    weightCutPct,
  ]);

  const syncDraftToTransactionContext = useCallback(
    (restoredDraft: SaleDraft) => {
      const now = new Date().toISOString();
      resetDraft();
      const evs: TransactionEvent[] = [];
      if (restoredDraft.cropName?.value) {
        evs.push({
          type: "SALE_FIELD_UPDATED",
          field: "cropName",
          value: restoredDraft.cropName.value,
          source: restoredDraft.cropName.source,
          timestamp: now,
        });
      }
      if (restoredDraft.grossWeight?.value) {
        evs.push({
          type: "SALE_FIELD_UPDATED",
          field: "grossWeight",
          value: restoredDraft.grossWeight.value,
          source: restoredDraft.grossWeight.source,
          timestamp: now,
        });
      }
      if (restoredDraft.weightUnit?.value) {
        evs.push({
          type: "SALE_FIELD_UPDATED",
          field: "weightUnit",
          value: restoredDraft.weightUnit.value,
          source: restoredDraft.weightUnit.source,
          timestamp: now,
        });
      }
      if (restoredDraft.ratePerUnit?.value) {
        evs.push({
          type: "SALE_FIELD_UPDATED",
          field: "ratePerUnit",
          value: restoredDraft.ratePerUnit.value,
          source: restoredDraft.ratePerUnit.source,
          timestamp: now,
        });
      }
      if (restoredDraft.rateUnit?.value) {
        evs.push({
          type: "SALE_FIELD_UPDATED",
          field: "rateUnit",
          value: restoredDraft.rateUnit.value,
          source: restoredDraft.rateUnit.source,
          timestamp: now,
        });
      }
      for (const ded of restoredDraft.deductions) {
        evs.push({ type: "SALE_DEDUCTION_ADDED", deduction: ded, timestamp: now });
      }
      for (const pay of restoredDraft.payments) {
        evs.push({ type: "SALE_PAYMENT_ADDED", payment: pay, timestamp: now });
      }
      if (evs.length > 0) {
        dispatchEvents(evs);
      }
    },
    [dispatchEvents, resetDraft]
  );

  const startNewChat = useCallback(() => {
    clearTranscripts();
    resetDraft();
    draftRef.current = createEmptyDraft();
    setActiveChatId(`chat_${Date.now()}`);
  }, [clearTranscripts, resetDraft]);

  const loadChat = useCallback(
    (chatId: string) => {
      const target = savedChats.find((c) => c.id === chatId);
      if (!target) return;
      clearTranscripts();
      setActiveChatId(target.id);
      setTranscripts(target.transcripts);

      if (target.draft && target.liveBreakdown !== undefined) {
        draftRef.current = target.draft;
        syncDraftToTransactionContext(target.draft);
        setLiveBreakdown(target.liveBreakdown ?? null);
        setMandiRateContext(target.mandiRateContext ?? null);
        setUnitConversion(target.unitConversion ?? null);
        setApmcAlerts(target.apmcAlerts ?? []);
        setWeightCutPct(target.weightCutPct ?? 0);
        return;
      }

      // Replay legacy chats without saved state
      let replayDraft = createEmptyDraft();
      let lastRes: ReturnType<typeof runLocalVoiceOrchestration> | null = null;
      for (const entry of target.transcripts) {
        if (entry.role === "user") {
          lastRes = runLocalVoiceOrchestration({
            transcript: entry.content,
            locale,
            draft: replayDraft,
          });
          replayDraft = lastRes.nextDraft;
        }
      }
      draftRef.current = replayDraft;
      syncDraftToTransactionContext(replayDraft);
      if (lastRes) {
        setLiveBreakdown(lastRes.liveBreakdown);
        setMandiRateContext(lastRes.mandiRateContext);
        setUnitConversion(lastRes.unitConversion);
        setApmcAlerts(lastRes.apmcAlerts);
        setWeightCutPct(lastRes.weightCutPct);
      }
    },
    [clearTranscripts, locale, savedChats, syncDraftToTransactionContext]
  );

  const deleteChat = useCallback(
    (chatId: string) => {
      setSavedChats((prev) => {
        const next = prev.filter((c) => c.id !== chatId);
        try {
          window.localStorage.setItem(VOICE_CHATS_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
      if (activeChatId === chatId) {
        startNewChat();
      }
    },
    [activeChatId, startNewChat]
  );

  const refreshBreakdownFromDraft = useCallback(
    (nextDraft: SaleDraft) => {
      draftRef.current = nextDraft;
      if (nextDraft.grossWeight?.value && nextDraft.ratePerUnit?.value) {
        const bd = reconcileSale({
          items: [
            {
              cropName: nextDraft.cropName?.value ?? "Crop Sale",
              grossWeight: nextDraft.grossWeight.value,
              weightUnit: nextDraft.weightUnit?.value ?? "quintal",
              ratePerUnit: nextDraft.ratePerUnit.value,
              rateUnit: nextDraft.rateUnit?.value ?? "quintal",
            },
          ],
          deductions: nextDraft.deductions,
          payments: nextDraft.payments,
        });
        setLiveBreakdown(bd);
        setApmcAlerts(bd.apmcAlerts ?? []);
        setWeightCutPct(bd.weightCutPct ?? 0);
        setShouldPromptReceiptPhoto(false);
      }
      if (nextDraft.cropName?.value) {
        const mandi =
          findMandiById(getStoredMandiId()) ?? getDefaultMandiForLocale(locale);
        const bench = matchBenchmarkRateForCrop(nextDraft.cropName.value, mandi.id);
        if (bench) {
          setMandiRateContext(
            applyMspComparison(
              {
                mandiName: mandi.name,
                commodity: bench.commodity,
                modalPrice: bench.modalPrice,
                mspFloor: bench.mspFloor,
                source: "benchmark",
              },
              nextDraft
            )
          );
        }
      }
    },
    [locale]
  );

  const seedChatFromSale = useCallback(
    (sale: SavedSaleRecord) => {
      const diffNum = Number(sale.breakdown.difference || 0);
      const isSettled = sale.breakdown.outcome === "MATCHED" || diffNum <= 1;
      const cleanCrop = sale.cropName.split("(")[0].trim();
      const resumePrompt = isSettled
        ? locale === "hi"
          ? `पिछला हिसाब खुल गया: ${cleanCrop} (${formatINRCompact(sale.breakdown.expectedPayment)}) पूरा चुकता हो चुका है। आज का भाव देखना है या नया हिसाब शुरू करें?`
          : `Welcome back — your ${cleanCrop} sale (${formatINRCompact(sale.breakdown.expectedPayment)}) is already settled. Would you like to check today's rates or start a new sale?`
        : locale === "hi"
          ? `पिछला हिसाब खुल गया: ${cleanCrop} में ${formatINRCompact(diffNum)} अभी बाकी हैं। क्या आपको बाकी पैसे मिल गए?`
          : `Welcome back — ${formatINRCompact(diffNum)} is still pending on your ${cleanCrop} sale. Did the buyer pay the remaining balance?`;

      if (sale.voiceChatId && savedChats.some((c) => c.id === sale.voiceChatId)) {
        loadChat(sale.voiceChatId);
        setTranscripts((prev) => [
          ...prev,
          {
            id: `${Date.now()}-resume`,
            role: "assistant",
            content: resumePrompt,
            timestamp: new Date().toISOString(),
          },
        ]);
        return;
      }

      clearTranscripts();
      const now = new Date().toISOString();
      const weightParts = (sale.weightLabel ?? "").split(" ");
      const rateClean = (sale.rateLabel ?? "").replace(/[^\d.]/g, "");
      let seededDraft = createEmptyDraft(`draft_${sale.id}`, now);
      const evs: TransactionEvent[] = [
        {
          type: "SALE_FIELD_UPDATED",
          field: "cropName",
          value: sale.cropName,
          source: "manual",
          timestamp: now,
        },
      ];
      if (weightParts[0] && !Number.isNaN(Number(weightParts[0]))) {
        evs.push({
          type: "SALE_FIELD_UPDATED",
          field: "grossWeight",
          value: weightParts[0],
          source: "manual",
          timestamp: now,
        });
      }
      if (rateClean) {
        evs.push({
          type: "SALE_FIELD_UPDATED",
          field: "ratePerUnit",
          value: rateClean,
          source: "manual",
          timestamp: now,
        });
      }
      if (Number(sale.breakdown.totalReceived) > 0) {
        evs.push({
          type: "SALE_PAYMENT_ADDED",
          payment: {
            id: `pay_resume_${Date.now()}`,
            amount: sale.breakdown.totalReceived,
            mode: "cash",
            confirmed: true,
          },
          timestamp: now,
        });
      }
      for (const ev of evs) {
        seededDraft = applyTransactionEvent(seededDraft, ev);
      }
      draftRef.current = seededDraft;
      syncDraftToTransactionContext(seededDraft);
      setLiveBreakdown(sale.breakdown);
      setApmcAlerts(sale.breakdown.apmcAlerts ?? []);
      setWeightCutPct(sale.breakdown.weightCutPct ?? 0);
      setActiveChatId(`chat_${Date.now()}`);
      setTranscripts([
        {
          id: `${Date.now()}-resume`,
          role: "assistant",
          content: resumePrompt,
          timestamp: now,
        },
      ]);
    },
    [clearTranscripts, loadChat, locale, savedChats, syncDraftToTransactionContext]
  );

  const clearAutoSaveFlag = useCallback(() => {
    setAutoSaveRequested(false);
  }, []);

  const clearShowBuyerFlag = useCallback(() => {
    setShowBuyerRequested(false);
  }, []);

  const clearNavigateTarget = useCallback(() => {
    setNavigateTarget(null);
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
        usingFallbackMic,
        interimTranscript,
        transcripts,
        savedChats,
        activeChatId,
        errorMessage,
        isConfigured,
        liveBreakdown,
        mandiRateContext,
        unitConversion,
        apmcAlerts,
        sanityWarnings,
        buyerQuestion,
        languageSwitchedLabel,
        shouldPromptReceiptPhoto,
        weightCutPct,
        latestAssistantReply,
        autoSaveRequested,
        showBuyerRequested,
        navigateTarget,
        clearAutoSaveFlag,
        clearShowBuyerFlag,
        clearNavigateTarget,
        startSession,
        stopSession,
        toggleMute,
        clearTranscripts,
        startNewChat,
        loadChat,
        deleteChat,
        seedChatFromSale,
        refreshBreakdownFromDraft,
        speakText,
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
