-- Xplorers LMS · Supabase setup (run once in Supabase → SQL Editor → New query → Run)
-- Then in the LMS click the sync pill (bottom-left) → "Supabase cloud" and enter:
--   Project URL (Settings → API), the anon public key, and a school id such as  xplorers-katy

create table if not exists public.lms_docs (
  school      text primary key,
  rev         bigint not null default 0,
  doc         jsonb,
  updated_at  timestamptz not null default now()
);

create table if not exists public.lms_kv (            -- live-game lobby/scoreboard keys (short-lived)
  school      text not null,
  k           text not null check (k like 'xpLive.%'),
  v           text,
  updated_at  timestamptz not null default now(),
  primary key (school, k)
);

alter table public.lms_docs enable row level security;
alter table public.lms_kv   enable row level security;

-- STARTER POLICIES (v1): anyone holding the anon key can read/write. Fine for a pilot with demo or first-name-only data.
-- Before real student data: move to Supabase Auth and restrict rows per school/teacher (see README "Hardening").
drop policy if exists lms_docs_rw on public.lms_docs;
create policy lms_docs_rw on public.lms_docs for all to anon, authenticated using (true) with check (true);
drop policy if exists lms_kv_rw on public.lms_kv;
create policy lms_kv_rw on public.lms_kv for all to anon, authenticated using (true) with check (true);

-- tidy old live-game keys (optional; needs pg_cron enabled under Database → Extensions)
-- select cron.schedule('xp_kv_cleanup','0 * * * *',$$delete from public.lms_kv where updated_at < now() - interval '6 hours'$$);
