"use client";

import { useEffect, useState } from "react";

const SELECTED_MANDI_KEY = "mandi_nyay_selected_mandi_v1";
const MANDI_EVENT = "mandi-nyay-mandi-change";

export function getStoredMandiId(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    return window.localStorage.getItem(SELECTED_MANDI_KEY) || undefined;
  } catch {
    return undefined;
  }
}

export function setStoredMandiId(mandiId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SELECTED_MANDI_KEY, mandiId);
    window.dispatchEvent(new Event(MANDI_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function useSelectedMandiId(fallbackId: string): [string, (id: string) => void] {
  const [mandiId, setMandiId] = useState<string>(() => getStoredMandiId() ?? fallbackId);

  useEffect(() => {
    const sync = () => {
      setMandiId(getStoredMandiId() ?? fallbackId);
    };
    const tId = window.setTimeout(sync, 0);
    window.addEventListener(MANDI_EVENT, sync);
    return () => {
      window.clearTimeout(tId);
      window.removeEventListener(MANDI_EVENT, sync);
    };
  }, [fallbackId]);

  const update = (nextId: string) => {
    setMandiId(nextId);
    setStoredMandiId(nextId);
  };

  return [mandiId, update];
}
