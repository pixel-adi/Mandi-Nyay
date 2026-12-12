import type {
  SaleDraft,
  TransactionEvent,
  WeightUnit,
} from "./events";

export function createEmptyDraft(
  id = "draft_initial",
  updatedAt = ""
): SaleDraft {
  return {
    id,
    deductions: [],
    payments: [],
    updatedAt,
  };
}

export function applyTransactionEvent(
  state: SaleDraft,
  event: TransactionEvent
): SaleDraft {
  switch (event.type) {
    case "SALE_DRAFT_CREATED":
      return {
        ...createEmptyDraft(event.draftId),
        updatedAt: event.timestamp,
      };

    case "SALE_FIELD_UPDATED": {
      const existing = state[event.field];
      // Never let automated voice/receipt updates silently overwrite a farmer-confirmed field
      if (
        existing &&
        existing.confirmed &&
        event.source !== "manual"
      ) {
        return state;
      }

      if (event.field === "weightUnit" || event.field === "rateUnit") {
        const unit = event.value as WeightUnit;
        return {
          ...state,
          [event.field]: {
            value: unit,
            confirmed: event.source === "manual",
            source: event.source,
          },
          updatedAt: event.timestamp,
        };
      }

      return {
        ...state,
        [event.field]: {
          value: event.value,
          confirmed: event.source === "manual",
          source: event.source,
        },
        updatedAt: event.timestamp,
      };
    }

    case "SALE_FIELD_CONFIRMED": {
      const existing = state[event.field];
      if (!existing) return state;
      return {
        ...state,
        [event.field]: {
          ...existing,
          confirmed: true,
        },
        updatedAt: event.timestamp,
      };
    }

    case "SALE_DEDUCTION_ADDED": {
      const exists = state.deductions.some(
        (d) =>
          d.kind === event.deduction.kind &&
          d.amountOrQty === event.deduction.amountOrQty
      );
      if (exists) return state;
      return {
        ...state,
        deductions: [...state.deductions, event.deduction],
        updatedAt: event.timestamp,
      };
    }

    case "SALE_PAYMENT_ADDED": {
      if (event.replace) {
        const confirmedOnly = state.payments.filter((p) => p.confirmed);
        return {
          ...state,
          payments: [...confirmedOnly, event.payment],
          updatedAt: event.timestamp,
        };
      }
      const exists = state.payments.some(
        (p) =>
          p.amount === event.payment.amount && p.mode === event.payment.mode
      );
      if (exists) return state;
      return {
        ...state,
        payments: [...state.payments, event.payment],
        updatedAt: event.timestamp,
      };
    }

    case "SALE_RECONCILED":
      return {
        ...state,
        reconciledOutcome: event.outcome,
        updatedAt: event.timestamp,
      };

    case "SALE_SAVED":
      return {
        ...state,
        savedSaleId: event.saleId,
        updatedAt: event.timestamp,
      };

    case "RECEIPT_ANALYZED":
      return {
        ...state,
        updatedAt: event.timestamp,
      };

    default:
      return state;
  }
}
