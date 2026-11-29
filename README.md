# Mandi Nyay — *Har Fasal Ka Sahi Hisaab*

A voice-first, mobile-first (360px+) financial assistant for small and marginal Indian farmers in **Hindi**, **Marathi**, and **English**.

## Quick Start (One-Command Docker — Zero Keys Required)

```bash
docker compose up --build
```

Open **http://localhost:3000** (recommended: Chrome DevTools mobile view at `360px` or `390px`).

The app starts in **Open Preview Mode** without any `.env` or secret keys. Every screen works out of the box, including:
- **Welcome & Language Selection (`/`)** — Hindi, Marathi, English
- **Farmer Home (`/home`)** — Voice CTA, Receipt Check, and 4 real-world mandi cases
- **Live Voice (`/voice`)** — Sarvam Samvaad `ConversationAgent` + one-tap sample phrases
- **Check & Confirm (`/review`)** — Crop chips, units (`kg`, `quintal`, `tonne`), deductions, payments
- **Receipt Comparison (`/receipt`)** — Upload mandi parchi or test Demo Receipt conflict check
- **Payment Reconciliation (`/reconcile`)** — Server-side `decimal.js` math + spoken **Listen to Hisaab** readout
- **Save & Share (`/share`)** — `@react-pdf/renderer` PDF download + summary copy/share
- **History (`/history`) & Settings (`/profile`)** — Local device persistence & privacy controls

## 25-Quintal Wheat Demo Case
1. Tap **Shortfall Found (25 qtl Wheat)** on `/home` (or **Fill 25 Quintal Wheat Example** on `/review`).
2. Tap **Calculate Exact Hisaab**:
   - Gross Crop Value: `₹60,000.00` (25 qtl × ₹2,400/qtl)
   - Quantity Deduction (100 kg): `- ₹2,400.00`
   - Transport Deduction: `- ₹2,000.00`
   - Expected Payment: `₹55,600.00`
   - Total Received: `₹53,000.00`
   - **Outcome:** `UNEXPLAINED_SHORTFALL` (`₹2,600.00`)

## Local Development & Tests

```bash
npm install
npm run dev
```

Run automated checks:
```bash
npx tsc --noEmit
npm run lint
npx vitest run
npx playwright test
```

## Optional Environment Variables
Copy `.env.example` to `.env.local` to enable live **Sarvam Samvaad** voice sessions, **Sarvam Document Intelligence** OCR, and **Supabase** cloud persistence (SQL schema & RLS in `supabase/migrations/0001_initial_schema.sql`).
