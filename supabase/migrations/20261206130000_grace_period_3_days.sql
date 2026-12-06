-- Grace period for new habits is 3 days (decided by Billy, 2026-12-06).
-- Only changes the default for new habits; existing rows keep their value.
alter table public.habits alter column grace_days set default 3;
