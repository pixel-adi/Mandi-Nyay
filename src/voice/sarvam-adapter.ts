"use client";

import {
  AgentState,
  BrowserAudioInterface,
  ConversationAgent,
  InteractionType,
  type AudioLevel,
  type ServerEventBase,
  type ServerTranscriptMsg,
} from "sarvam-conv-ai-sdk/browser";
import type { VoiceSessionState } from "./types";

export interface SarvamAdapterCallbacks {
  onStateChange: (state: VoiceSessionState) => void;
  onTranscript: (role: "user" | "assistant", content: string) => void;
  onAudioLevel: (level: number) => void;
  onServerEvent?: (event: ServerEventBase) => void;
  onError: (message: string) => void;
}

export interface SarvamStartParams {
  orgId: string;
  workspaceId: string;
  appId: string;
  proxyBaseUrl: string;
  userIdentifier: string;
}

function mapAgentState(agentState: AgentState, isMuted: boolean): VoiceSessionState {
  if (isMuted) return "muted";
  switch (agentState) {
    case AgentState.CONNECTING:
      return "connecting";
    case AgentState.CONNECTED:
    case AgentState.LISTENING:
      return "listening";
    case AgentState.SPEAKING:
      return "speaking";
    case AgentState.IDLE:
      return "disconnected";
    case AgentState.ERROR:
      return "error";
    default:
      return "listening";
  }
}

export class SarvamVoiceAdapter {
  private agent: ConversationAgent | null = null;
  private audioInterface: BrowserAudioInterface | null = null;

  async start(params: SarvamStartParams, callbacks: SarvamAdapterCallbacks): Promise<void> {
    await this.stop();

    callbacks.onStateChange("connecting");

    const audioInterface = new BrowserAudioInterface();
    this.audioInterface = audioInterface;

    const agent = new ConversationAgent({
      // Credentials stay on the server; browser connects via our proxy baseUrl
      apiKey: "",
      baseUrl: params.proxyBaseUrl,
      audioInterface,
      config: {
        org_id: params.orgId,
        workspace_id: params.workspaceId,
        app_id: params.appId,
        user_identifier: params.userIdentifier,
        user_identifier_type: "custom",
        interaction_type: InteractionType.CALL,
        input_sample_rate: 16000,
        output_sample_rate: 16000,
      },
      stateCallback: (nextState: AgentState) => {
        const muted = this.agent?.isMuted() ?? false;
        callbacks.onStateChange(mapAgentState(nextState, muted));
      },
      transcriptCallback: async (msg: ServerTranscriptMsg) => {
        const role = String(msg.role) === "bot" ? "assistant" : "user";
        if (msg.content?.trim()) {
          callbacks.onTranscript(role, msg.content.trim());
        }
      },
      audioLevelCallback: (level: AudioLevel) => {
        const normalized = Math.max(0, Math.min(1, level.rms ?? level.peak ?? 0));
        callbacks.onAudioLevel(normalized);
      },
      eventCallback: async (event: ServerEventBase) => {
        callbacks.onServerEvent?.(event);
      },
      startCallback: async () => {
        callbacks.onStateChange("listening");
      },
      endCallback: async () => {
        callbacks.onStateChange("disconnected");
        callbacks.onAudioLevel(0);
      },
    });

    this.agent = agent;

    try {
      await agent.start();
      const connected = await agent.waitForConnect(12);
      if (!connected) {
        callbacks.onError("Connection timed out while reaching Sarvam Samvaad.");
        await this.stop();
        callbacks.onStateChange("error");
      }
    } catch (err) {
      const message =
        err instanceof Error && err.name === "NotAllowedError"
          ? "Microphone permission was denied. Please allow mic access in your browser."
          : err instanceof Error
            ? err.message
            : "Unable to start Sarvam voice session.";
      callbacks.onError(message);
      await this.stop();
      callbacks.onStateChange("error");
    }
  }

  toggleMute(): boolean {
    if (!this.agent) return false;
    if (this.agent.isMuted()) {
      this.agent.unmute();
      return false;
    }
    this.agent.mute();
    return true;
  }

  isMuted(): boolean {
    return this.agent?.isMuted() ?? false;
  }

  async stop(): Promise<void> {
    if (this.agent) {
      try {
        await this.agent.stop();
      } catch {
        // Ignore cleanup errors on already-closed sockets
      }
      this.agent = null;
    }
    this.audioInterface = null;
  }
}
