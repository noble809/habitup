-- Explicit table privileges for the Data API roles.
--
-- Hosted projects no longer auto-grant new public tables to anon /
-- authenticated / service_role, so without these every query from the app
-- was denied (the signed-in user's profile looked missing → /login loop).
--
-- Grants say which operations a role may attempt; RLS policies still decide
-- which rows. Each grant below matches the policies in the init migration.
-- anon gets nothing: the app is sign-in only.
--
-- Column-limited UPDATE grants on profiles and friendships already exist
-- (init migration), so UPDATE is deliberately not granted on those here.

grant usage on schema public to authenticated, service_role;

grant select                          on public.profiles    to authenticated;
grant select, insert, update, delete  on public.habits      to authenticated;
grant select, insert, update, delete  on public.check_ins   to authenticated;
grant select, insert, delete          on public.friendships to authenticated;
grant select, insert                  on public.reactions   to authenticated;

-- Server-only jobs (reminders) use the service role key.
grant select, insert, update, delete
  on public.profiles, public.habits, public.check_ins, public.friendships, public.reactions
  to service_role;
