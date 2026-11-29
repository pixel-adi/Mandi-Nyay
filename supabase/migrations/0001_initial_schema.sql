-- Mandi Nyay — Initial Supabase PostgreSQL Schema & Row Level Security
-- Maintains private farmer records, idempotent financial writes, and audit trails.

create extension if not exists "pgcrypto";

-- 1. Farmer Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  preferred_locale text not null default 'hi' check (preferred_locale in ('hi', 'mr', 'en')),
  village text,
  district text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Sales (Top-level transaction record)
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  idempotency_key text not null,
  crop_summary text not null,
  mandi_name text,
  buyer_name text,
  outcome text not null check (
    outcome in (
      'MATCHED',
      'UNEXPLAINED_SHORTFALL',
      'PARTIALLY_PAID',
      'HIGHER_PAYMENT',
      'MISSING_INFORMATION',
      'SOURCE_CONFLICT'
    )
  ),
  gross_amount numeric(14, 2) not null default 0 check (gross_amount >= 0),
  quantity_deduction_amount numeric(14, 2) not null default 0 check (quantity_deduction_amount >= 0),
  monetary_deduction_amount numeric(14, 2) not null default 0 check (monetary_deduction_amount >= 0),
  expected_payment numeric(14, 2) not null default 0 check (expected_payment >= 0),
  total_received numeric(14, 2) not null default 0 check (total_received >= 0),
  difference numeric(14, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, idempotency_key)
);

-- 3. Sale Line Items
create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  crop_name text not null,
  grade text,
  gross_weight numeric(14, 4) check (gross_weight >= 0),
  net_weight numeric(14, 4) check (net_weight >= 0),
  weight_unit text not null check (weight_unit in ('kg', 'quintal', 'tonne')),
  rate_per_unit numeric(14, 2) not null check (rate_per_unit >= 0),
  rate_unit text not null check (rate_unit in ('kg', 'quintal', 'tonne')),
  created_at timestamptz not null default now()
);

-- 4. Sale Deductions
create table if not exists public.sale_deductions (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  kind text not null check (kind in ('quantity', 'transport', 'mandi_fee', 'commission', 'labour', 'other')),
  amount_or_qty numeric(14, 4) not null check (amount_or_qty >= 0),
  unit text check (unit in ('kg', 'quintal', 'tonne')),
  already_reflected_in_net boolean not null default false,
  created_at timestamptz not null default now()
);

-- 5. Sale Payments
create table if not exists public.sale_payments (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(14, 2) not null check (amount >= 0),
  mode text not null check (mode in ('cash', 'upi', 'bank', 'advance')),
  is_pending_promise boolean not null default false,
  created_at timestamptz not null default now()
);

-- 6. Receipts (Private Storage evidence + OCR extracted fields)
create table if not exists public.receipts (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid references public.sales(id) on delete set null,
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null,
  extractor_provider text not null default 'sarvam-document-intelligence',
  raw_ocr_payload jsonb not null default '{}'::jsonb,
  extracted_fields jsonb not null default '{}'::jsonb,
  confidence numeric(4, 3),
  created_at timestamptz not null default now()
);

-- 7. Sale Events (Audit & correction history)
create table if not exists public.sale_events (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid references public.sales(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 8. Agent Sessions (Sarvam Samvaad voice session logs)
create table if not exists public.agent_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sarvam_interaction_id text,
  locale text not null default 'hi',
  status text not null default 'started',
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

-- Enable Row Level Security on all tables
alter table public.profiles enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.sale_deductions enable row level security;
alter table public.sale_payments enable row level security;
alter table public.receipts enable row level security;
alter table public.sale_events enable row level security;
alter table public.agent_sessions enable row level security;

-- Owner-only RLS policies
create policy "profiles_owner_all" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "sales_owner_all" on public.sales
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "sale_items_owner_all" on public.sale_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "sale_deductions_owner_all" on public.sale_deductions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "sale_payments_owner_all" on public.sale_payments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "receipts_owner_all" on public.receipts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "sale_events_owner_all" on public.sale_events
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "agent_sessions_owner_all" on public.agent_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
