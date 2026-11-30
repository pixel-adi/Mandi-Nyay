"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LottiePlayer } from "./lottie-player";

const SPLASH_KEY = "mandi_nyay_splash_seen_v1";
const ONBOARDED_KEY = "mandi_nyay_onboarded_v1";

export function BrandSplash() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const seen = window.sessionStorage.getItem(SPLASH_KEY);
      const onboarded = window.localStorage.getItem(ONBOARDED_KEY);

      if (reduced || seen) {
        if (onboarded) {
          router.replace("/home");
        }
        return;
      }

      const showTimer = window.setTimeout(() => setVisible(true), 0);
      const hideTimer = window.setTimeout(() => {
        window.sessionStorage.setItem(SPLASH_KEY, "1");
        setVisible(false);
        if (onboarded) {
          router.replace("/home");
        }
      }, 1800);

      return () => {
        window.clearTimeout(showTimer);
        window.clearTimeout(hideTimer);
      };
    } catch {
      return;
    }
  }, [router]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Mandi Nyay"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--mn-background)] px-6 text-center"
    >
      <div className="mn-neu-orb flex h-40 w-40 items-center justify-center rounded-full p-4">
        <LottiePlayer
          src="/lotties/mandi-nyay-logo-intro.json"
          loop={false}
          className="h-32 w-32"
        />
      </div>
      <h2 className="mt-6 text-2xl font-bold tracking-tight text-[var(--mn-dark-text)]">
        मंडी न्याय
      </h2>
      <p className="mt-1 text-sm font-semibold text-[var(--mn-primary)]">
        हर फसल का सही हिसाब
      </p>
    </div>
  );
}
