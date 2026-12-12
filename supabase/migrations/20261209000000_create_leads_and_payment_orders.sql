create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  service text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_email_idx on public.leads (email);

create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('razorpay', 'cashfree')),
  provider_order_id text not null unique,
  provider_payment_id text unique,
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  package_id text not null,
  package_category text not null,
  package_name text not null,
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null,
  monthly_ad_budget numeric(12, 2),
  description text,
  status text not null default 'pending' check (status in ('pending', 'paid')),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  receipt_sent_at timestamptz
);

create index if not exists payment_orders_created_at_idx on public.payment_orders (created_at desc);
create index if not exists payment_orders_status_idx on public.payment_orders (status);

alter table public.leads enable row level security;
alter table public.payment_orders enable row level security;
