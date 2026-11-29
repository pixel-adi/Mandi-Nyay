"use client";

import React from "react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { StepProgress } from "@/components/layout/step-progress";
import { LiveVoicePanel } from "@/components/voice/live-voice-panel";
import { useLocale } from "@/lib/i18n/locale-provider";

export default function VoicePage() {
  const { t } = useLocale();

  return (
    <MobileShell title={t.voice.title}>
      <div className="space-y-5">
        <StepProgress current={1} />
        <div>
          <h1 className="text-xl font-bold text-[var(--mn-dark-text)]">
            {t.voice.title}
          </h1>
          <p className="text-xs text-[var(--mn-muted-text)]">{t.voice.subtitle}</p>
        </div>
        <LiveVoicePanel />
      </div>
    </MobileShell>
  );
}
