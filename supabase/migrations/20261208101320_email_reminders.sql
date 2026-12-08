-- Email reminders (project.md §5.7, decided 2026-12-08: email only for the MVP).
--
-- 1. A per-user switch, editable by the user like their other profile fields.
-- 2. reminder_sends: one row per (habit, local date) once its email went out,
--    so a reminder is never sent twice even if two job runs overlap.
-- 3. A pg_cron job that calls the app's /api/reminders/send every 5 minutes.
--    It reads its URL and secret from Supabase Vault and does nothing until
--    both are set (see docs/project.md §5.7 "Setup").

-- 1 ─ Profile switch ───────────────────────────────────────────────────────
alter table public.profiles
  add column email_reminders boolean not null default true;

grant update (email_reminders) on public.profiles to authenticated;

-- 2 ─ Sent log (service role only) ─────────────────────────────────────────
create table public.reminder_sends (
  habit_id uuid not null references public.habits (id) on delete cascade,
  date     date not null,                 -- the user's local date
  sent_at  timestamptz not null default now(),
  primary key (habit_id, date)
);

alter table public.reminder_sends enable row level security;
-- No policies: users never read or write this table. Only the reminders job
-- (service role, which bypasses RLS) touches it.
grant select, insert, delete on public.reminder_sends to service_role;

-- 3 ─ Schedule ─────────────────────────────────────────────────────────────
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'send-email-reminders',
  '*/5 * * * *',
  $job$
    select net.http_post(
      url := (select decrypted_secret from vault.decrypted_secrets where name = 'reminders_url'),
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (
          select decrypted_secret from vault.decrypted_secrets where name = 'reminders_cron_secret'
        )
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 20000
    )
    where exists (select 1 from vault.decrypted_secrets where name = 'reminders_url')
      and exists (select 1 from vault.decrypted_secrets where name = 'reminders_cron_secret');
  $job$
);
