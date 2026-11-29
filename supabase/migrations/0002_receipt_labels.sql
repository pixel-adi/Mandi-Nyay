-- Add Paper Receipt display & source metadata columns to public.sales
alter table public.sales
  add column if not exists weight_label text,
  add column if not exists rate_label text,
  add column if not exists receipt_source text not null default 'manual'
    check (receipt_source in ('voice', 'receipt', 'manual'));
