"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
  useState,
} from "react";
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

const SESSION_KEY = "mandi_nyay_active_session_v1";

interface SessionState {
  draft: SaleDraft;
  reconciliation: ReconciliationBreakdown | null;
}

type Action =
  | TransactionEvent
  | { type: "__HYDRATE__"; session: SessionState }
  | { type: "__SET_RECONCILIATION__"; breakdown: ReconciliationBreakdown | null };

function sessionReducer(state: SessionState, action: Action): SessionState {
  if (action.type === "__HYDRATE__") {
    return action.session;
  }
  if (action.type === "__SET_RECONCILIATION__") {
    return { ...state, reconciliation: action.breakdown };
  }
  const nextDraft = applyTransactionEvent(state.draft, action);
  return {
    draft: nextDraft,
    reconciliation:
      action.type === "SALE_DRAFT_CREATED" ? null : state.reconciliation,
  };
}

export function TransactionProvider({ children }: { children: React.ReactNode }) {
  const [session, dispatch] = useReducer(sessionReducer, undefined, () => ({
    draft: createEmptyDraft("draft_initial"),
    reconciliation: null,
  }));
  const [events, setEvents] = useState<TransactionEvent[]>([]);
  const skipNextSaveRef = useRef(true);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SessionState>;
        if (parsed.draft) {
          dispatch({
            type: "__HYDRATE__",
            session: {
              draft: parsed.draft,
              reconciliation: parsed.reconciliation ?? null,
            },
          });
          return;
        }
      }
    } catch {
      // Ignore sessionStorage errors
    }
    skipNextSaveRef.current = false;
  }, []);

  useEffect(() => {
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore sessionStorage errors
    }
  }, [session]);

  const setReconciliation = useCallback(
    (breakdown: ReconciliationBreakdown | null) => {
      dispatch({ type: "__SET_RECONCILIATION__", breakdown });
    },
    []
  );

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
  }, []);

  return (
    <TransactionContext.Provider
      value={{
        draft: session.draft,
        events,
        reconciliation: session.reconciliation,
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
