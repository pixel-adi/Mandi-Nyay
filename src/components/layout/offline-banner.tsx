"use client";

import React, { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-provider";

export function OfflineBanner() {
  const { locale } = useLocale();
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Non-blocking SW registration
      });
    }

    const sync = () => setIsOffline(!navigator.onLine);
    const tId = window.setTimeout(sync, 0);
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.clearTimeout(tId);
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      className="mx-4 mt-2 flex items-center justify-center gap-2 rounded-2xl bg-[var(--mn-warm-accent-soft)] px-3 py-1.5 text-xs font-bold text-[#6E470C]"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>
        {locale === "hi"
          ? "ऑफ़लाइन मोड — लोकल हिसाब और पुरानी पर्चियाँ चालू हैं"
          : locale === "mr"
            ? "ऑफलाइन मोड — स्थानिक हिशोब व जुन्या पावत्या सुरू आहेत"
            : "Offline Mode · Local Math & Saved History Active"}
      </span>
    </div>
  );
}
