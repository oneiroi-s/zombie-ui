-- Run this in Supabase Dashboard -> SQL Editor

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event text not null,
  path text not null default '/',
  label text,
  component text,
  ts bigint not null
);

create index if not exists analytics_events_ts_idx
  on public.analytics_events (ts desc);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  role text,
  note text,
  source_path text not null default '/',
  ts bigint not null
);

create index if not exists newsletter_subscribers_ts_idx
  on public.newsletter_subscribers (ts desc);

-- Keep tables private; server routes use SUPABASE_SERVICE_ROLE_KEY
alter table public.analytics_events enable row level security;
alter table public.newsletter_subscribers enable row level security;

create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  role text not null default 'admin',
  created_at bigint not null default (extract(epoch from now()) * 1000)::bigint
);

alter table public.admin_users enable row level security;
