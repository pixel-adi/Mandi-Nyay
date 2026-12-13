"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { LottiePlayer } from "./lottie-player";

const ONBOARDED_KEY = "mandi_nyay_onboarded_v1";
let splashShownThisLoad = false;

export function BrandSplash() {
  const router = useRouter();
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    try {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const onboarded = window.localStorage.getItem(ONBOARDED_KEY);

      if (reduced || splashShownThisLoad) {
        if (pathname === "/" && onboarded) {
          router.replace("/home");
        }
        return;
      }

      splashShownThisLoad = true;
      const showTimer = window.setTimeout(() => setVisible(true), 0);
      const fadeTimer = window.setTimeout(() => setFading(true), 3200);
      const hideTimer = window.setTimeout(() => {
        setVisible(false);
        if (pathname === "/" && onboarded) {
          router.replace("/home");
        }
      }, 3600);

      return () => {
        window.clearTimeout(showTimer);
        window.clearTimeout(fadeTimer);
        window.clearTimeout(hideTimer);
      };
    } catch {
      return;
    }
  }, [pathname, router]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Mandi Nyay"
      className={`fixed inset-y-0 left-1/2 z-50 flex w-full max-w-[412px] -translate-x-1/2 flex-col items-center bg-[#FBF8EE] text-center transition-opacity duration-400 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <Image
        src="/images/splash-bg.jpg"
        alt="Indian farmers at sunrise"
        fill
        priority
        sizes="100vw"
        className="object-cover object-bottom"
      />
      <div className="relative z-10 flex flex-col items-center px-6 pt-14 sm:pt-16">
        <div className="mn-neu-orb flex h-36 w-36 items-center justify-center rounded-full border border-[var(--mn-border)]/70 p-3.5">
          <LottiePlayer
            src="/lotties/mandi-nyay-logo-intro.json"
            loop={false}
            className="h-28 w-28"
          />
        </div>
        <h2 className="mt-5 text-2xl font-bold tracking-tight text-[var(--mn-dark-text)]">
          मंडी न्याय
        </h2>
        <p className="mt-1 text-sm font-semibold text-[var(--mn-primary)]">
          हर फसल का सही हिसाब
        </p>
      </div>
    </div>
  );
}
