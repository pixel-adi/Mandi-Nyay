"use client";

import React from "react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { StepProgress } from "@/components/layout/step-progress";
import { LiveVoicePanel } from "@/components/voice/live-voice-panel";
import { useLocale } from "@/lib/i18n/locale-provider";
import { useVoiceAgent } from "@/voice/voice-provider";

export default function VoicePage() {
  const { t } = useLocale();
  const { transcripts } = useVoiceAgent();
  const isFullScreenChat = transcripts.length > 0;

  return (
    <MobileShell title={t.voice.title} hideNav={isFullScreenChat}>
      <div className={isFullScreenChat ? "flex h-[calc(100dvh-96px)] flex-col" : "space-y-5"}>
        {!isFullScreenChat && (
          <>
            <StepProgress current={1} />
            <div>
              <h1 className="text-xl font-bold text-[var(--mn-dark-text)]">
                {t.voice.title}
              </h1>
              <p className="text-sm text-[var(--mn-muted-text)]">{t.voice.subtitle}</p>
            </div>
          </>
        )}
        <LiveVoicePanel />
      </div>
    </MobileShell>
  );
}
