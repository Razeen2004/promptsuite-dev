// Database schema. Idempotent: safe to run on every start.
export const SCHEMA = `
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text not null,
  password_hash text not null,
  role text not null default 'member' check (role in ('admin','member')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists users_email_key on users (lower(email));

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists sessions_user_idx on sessions (user_id);

create table if not exists password_resets (
  token_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  used_at timestamptz
);

-- A sending/receiving address, optionally assigned to one user.
create table if not exists mailboxes (
  id uuid primary key default gen_random_uuid(),
  address text not null,
  display_name text not null default '',
  user_id uuid references users(id) on delete set null,
  forward_to text,
  keep_archive boolean not null default true,
  receive_only boolean not null default false,
  daily_limit int not null default 80,
  created_at timestamptz not null default now()
);
create unique index if not exists mailboxes_address_key on mailboxes (lower(address));

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  dedupe_key text not null unique,
  name text not null,
  first_name text,
  email text,
  email_on_own_domain boolean,
  phone text,
  address text,
  website text,
  domain text,
  category text,
  segment text,
  tier text,
  score int,
  lead_type text,
  reasons text,
  issues text[] not null default '{}',
  rating numeric,
  reviews int,
  status text not null default 'new'
    check (status in ('new','queued','sent','replied','bounced','unsubscribed','invalid','no_email')),
  stage text not null default 'Lead',
  notes text,
  source text,
  last_activity_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists leads_status_idx on leads (status);
create index if not exists leads_email_idx on leads (lower(email));

create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mailbox_id uuid references mailboxes(id) on delete set null,
  status text not null default 'draft' check (status in ('draft','running','paused','done')),
  daily_limit int not null default 80,
  window_start text not null default '09:00',
  window_end text not null default '17:00',
  timezone text not null default 'Asia/Karachi',
  pause_bounce_rate numeric not null default 5,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- One row per planned/sent outreach email.
create table if not exists campaign_leads (
  campaign_id uuid not null references campaigns(id) on delete cascade,
  lead_id uuid not null references leads(id) on delete cascade,
  status text not null default 'queued' check (status in ('queued','sending','sent','failed','skipped')),
  template_key text,
  attempts int not null default 0,
  last_error text,
  sent_at timestamptz,
  primary key (campaign_id, lead_id)
);
create index if not exists campaign_leads_status_idx on campaign_leads (campaign_id, status);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads(id) on delete set null,
  campaign_id uuid references campaigns(id) on delete set null,
  mailbox_id uuid references mailboxes(id) on delete set null,
  sent_by uuid references users(id) on delete set null,
  direction text not null check (direction in ('out','in','note')),
  from_address text,
  to_address text,
  subject text,
  html text,
  body_text text,
  resend_id text,
  message_id text,
  in_reply_to text,
  status text not null default 'sent',
  read_at timestamptz,
  starred boolean not null default false,
  folder text not null default 'inbox',
  created_at timestamptz not null default now()
);
create index if not exists messages_lead_idx on messages (lead_id, created_at);
create unique index if not exists messages_resend_key on messages (resend_id) where resend_id is not null;

create table if not exists email_templates (
  key text primary key,
  name text not null,
  subject text not null,
  html text not null,
  updated_at timestamptz not null default now()
);

create table if not exists suppressions (
  email text primary key,
  reason text not null,
  created_at timestamptz not null default now()
);

create table if not exists webhook_events (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  resend_id text,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

alter table campaigns add column if not exists next_send_at timestamptz;
alter table campaigns add column if not exists filter jsonb not null default '{}';
alter table campaign_leads add column if not exists claimed_at timestamptz;
alter table leads add column if not exists starred boolean not null default false;
alter table leads add column if not exists archived boolean not null default false;
alter table leads add column if not exists unread boolean not null default false;
alter table leads add column if not exists state text;
alter table leads add column if not exists email_check jsonb;
alter table campaigns add column if not exists gap_minutes int; -- fixed pause between emails; null = spread over the window
alter table campaigns add column if not exists weekdays_only boolean not null default false;
alter table campaigns add column if not exists start_on date;
alter table campaigns add column if not exists pause_reason text;
alter table campaigns add column if not exists resumed_at timestamptz; -- bounces are judged from here on
create table if not exists worker_state (id int primary key, ticked_at timestamptz not null); -- the scheduler's heartbeat
alter table mailboxes add column if not exists reply_to text;   -- where replies should go, if not the sending address
create table if not exists inbound_seen (resend_id text primary key, created_at timestamptz not null default now());
alter table messages add column if not exists template_key text;
create index if not exists messages_out_idx on messages (lead_id) where direction = 'out';
`;
