-- A payment link (the `checkout` function's signed 30-minute link) belongs to the browser that opens it
-- first. Forwarded or copied, it can't open the account on another computer (0.1.9 testers, 2026-12-10).
-- Only the `pay` function (service role) reads or writes it.
create table if not exists public.pay_link_claims (
  link text primary key,          -- sha-256 of the link's signature, never the link itself
  browser text not null,          -- a random id the payment page keeps in that browser
  created_at timestamptz not null default now()
);
alter table public.pay_link_claims enable row level security;
