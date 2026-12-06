-- The monthly "Building Artifice" letter: who asked for it, and whether they confirmed.
-- Only the letter-join and letter-confirm functions (service role) read or write this table;
-- the public API can't see it. The confirmed list itself lives in a Resend audience, which
-- sends the letters as broadcasts with a one-click unsubscribe link.

create table if not exists public.letter_subscribers (
  email text primary key,
  status text not null default 'pending' check (status in ('pending', 'confirmed')),
  token_hash text,                        -- the confirm link's token, hashed; cleared once used
  source text,                            -- which page they joined from (letters, letter, changelog)
  sent_at timestamptz,                    -- when the last confirm email went out
  created_at timestamptz not null default now(),
  confirmed_at timestamptz
);
alter table public.letter_subscribers enable row level security;   -- no policies: functions only
