"use client";

import React, { useEffect, useState } from "react";
import { LottiePlayer } from "./lottie-player";

const SPLASH_KEY = "mandi_nyay_splash_seen_v1";

export function BrandSplash() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const seen = window.sessionStorage.getItem(SPLASH_KEY);
      if (reduced || seen) return;

      const showTimer = window.setTimeout(() => setVisible(true), 0);
      const hideTimer = window.setTimeout(() => {
        window.sessionStorage.setItem(SPLASH_KEY, "1");
        setVisible(false);
      }, 1900);

      return () => {
        window.clearTimeout(showTimer);
        window.clearTimeout(hideTimer);
      };
    } catch {
      return;
    }
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    try {
      window.sessionStorage.setItem(SPLASH_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Mandi Nyay Intro"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--mn-background)] px-6 text-center"
    >
      <div className="mn-neu-orb flex h-40 w-40 items-center justify-center rounded-full p-4">
        <LottiePlayer
          src="/lotties/mandi-nyay-logo-intro.json"
          loop={false}
          className="h-32 w-32"
        />
      </div>
      <h2 className="mt-5 text-2xl font-bold text-[var(--mn-dark-text)]">
        मंडी न्याय
      </h2>
      <p className="mt-1 text-sm font-semibold text-[var(--mn-primary)]">
        हर फसल का सही हिसाब
      </p>
      <button
        type="button"
        onClick={dismiss}
        className="mt-8 rounded-full border border-[var(--mn-border)] bg-[var(--mn-surface)] px-5 py-2 text-xs font-semibold text-[var(--mn-muted-text)] cursor-pointer hover:text-[var(--mn-dark-text)]"
      >
        Skip
      </button>
    </div>
  );
}
