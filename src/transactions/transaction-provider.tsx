"use client";

import React, { createContext, useCallback, useContext, useReducer, useState } from "react";
import { applyTransactionEvent, createEmptyDraft } from "./reducer";
import type { SaleDraft, TransactionEvent } from "./events";
import type { ReconciliationBreakdown } from "@/finance/types";

interface TransactionContextValue {
  draft: SaleDraft;
  events: TransactionEvent[];
  reconciliation: ReconciliationBreakdown | null;
  setReconciliation: (breakdown: ReconciliationBreakdown | null) => void;
  dispatchEvent: (event: TransactionEvent) => void;
  dispatchEvents: (events: TransactionEvent[]) => void;
  resetDraft: () => void;
}

const TransactionContext = createContext<TransactionContextValue | null>(null);

function draftReducer(state: SaleDraft, event: TransactionEvent): SaleDraft {
  return applyTransactionEvent(state, event);
}

export function TransactionProvider({ children }: { children: React.ReactNode }) {
  const [draft, dispatch] = useReducer(draftReducer, undefined, () =>
    createEmptyDraft("draft_initial")
  );
  const [events, setEvents] = useState<TransactionEvent[]>([]);
  const [reconciliation, setReconciliation] =
    useState<ReconciliationBreakdown | null>(null);

  const dispatchEvent = useCallback((event: TransactionEvent) => {
    dispatch(event);
    setEvents((prev) => [...prev, event]);
  }, []);

  const dispatchEvents = useCallback((nextEvents: TransactionEvent[]) => {
    if (nextEvents.length === 0) return;
    for (const ev of nextEvents) {
      dispatch(ev);
    }
    setEvents((prev) => [...prev, ...nextEvents]);
  }, []);

  const resetDraft = useCallback(() => {
    const ev: TransactionEvent = {
      type: "SALE_DRAFT_CREATED",
      draftId: `draft_${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    dispatch(ev);
    setEvents([ev]);
    setReconciliation(null);
  }, []);

  return (
    <TransactionContext.Provider
      value={{
        draft,
        events,
        reconciliation,
        setReconciliation,
        dispatchEvent,
        dispatchEvents,
        resetDraft,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactionDraft() {
  const ctx = useContext(TransactionContext);
  if (!ctx) {
    throw new Error("useTransactionDraft must be used within a TransactionProvider");
  }
  return ctx;
}
