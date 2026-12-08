-- RLS privacy checks. Run with: npx supabase test db --remote
-- Covers the most important rule: friends only see habits where
-- is_shared = true AND the friendship is accepted.
begin;
create extension if not exists pgtap with schema extensions;
-- With --remote the CLI connects as a temporary login role that has no
-- usage on the `extensions` schema (where pgTAP lives), so run as postgres,
-- like the local stack does. Use `set local role postgres` (not `reset role`)
-- to leave a user role below, since reset goes back to the login role.
set local role postgres;
set local search_path = public, extensions;

select plan(43);

-- Table privileges: RLS filters rows, but the role still needs a grant to
-- touch the table at all (hosted projects don't auto-grant new tables).
select ok(has_table_privilege('authenticated', 'public.profiles', 'select'), 'authenticated can select profiles');
select ok((select bool_and(has_table_privilege('authenticated', 'public.habits', p)) from unnest(array['select','insert','update','delete']) p), 'authenticated can use habits');
select ok((select bool_and(has_table_privilege('authenticated', 'public.check_ins', p)) from unnest(array['select','insert','delete']) p), 'authenticated can use check_ins');
select ok(not has_table_privilege('anon', 'public.habits', 'select'), 'anon cannot read habits');
select ok(not has_table_privilege('authenticated', 'public.profiles', 'delete'), 'authenticated cannot delete profiles');

-- Users: billy, maya (accepted friend), jonah (pending), stranger
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000b', 'billy@test.dev',  '{"username":"billy"}'),
  ('00000000-0000-0000-0000-00000000000a', 'maya@test.dev',   '{"username":"maya"}'),
  ('00000000-0000-0000-0000-00000000000c', 'jonah@test.dev',  '{"username":"jonah"}'),
  ('00000000-0000-0000-0000-00000000000d', 'stranger@test.dev', '{"username":"stranger"}');

select is((select count(*)::int from public.profiles where id in ('00000000-0000-0000-0000-00000000000a','00000000-0000-0000-0000-00000000000b','00000000-0000-0000-0000-00000000000c','00000000-0000-0000-0000-00000000000d')), 4, 'signup trigger creates profiles');

insert into public.habits (id, user_id, name, emoji, frequency, is_shared) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000b', 'Morning run', '🏃', 'daily', true),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000b', 'Journal',     '📓', 'daily', false);

insert into public.check_ins (habit_id, user_id, date) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000b', '2026-12-06'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000b', '2026-12-06');

insert into public.friendships (requester_id, addressee_id, status) values
  ('00000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000a', 'accepted'),
  ('00000000-0000-0000-0000-00000000000c', '00000000-0000-0000-0000-00000000000b', 'pending');

-- Helper: act as a user.
create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

-- ── Billy (owner) ──
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b');
select is((select count(*)::int from public.habits), 2, 'owner sees all own habits');
select is((select count(*)::int from public.check_ins), 2, 'owner sees all own check-ins');

-- ── Maya (accepted friend) ──
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
select is((select count(*)::int from public.habits), 1, 'accepted friend sees only shared habits');
select is((select name from public.habits limit 1), 'Morning run', 'the visible habit is the shared one');
select is((select count(*)::int from public.check_ins), 1, 'accepted friend sees only check-ins of shared habits');
select throws_ok(
  $$ insert into public.check_ins (habit_id, user_id, date)
     values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', '2026-12-07') $$,
  '42501', null, 'friend cannot check in on someone else''s habit');
update public.habits set name = 'hacked' where id = '10000000-0000-0000-0000-000000000001';
select is((select name from public.habits where id = '10000000-0000-0000-0000-000000000001'), 'Morning run', 'friend cannot edit a shared habit');
select lives_ok(
  $$ insert into public.reactions (from_user, to_user, kind)
     values ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b', 'cheer') $$,
  'friend can cheer');

-- ── Jonah (pending request) ──
select pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
select is((select count(*)::int from public.habits), 0, 'pending friend sees no habits');
select is((select count(*)::int from public.check_ins), 0, 'pending friend sees no check-ins');
select throws_ok(
  $$ insert into public.reactions (from_user, to_user, kind)
     values ('00000000-0000-0000-0000-00000000000c', '00000000-0000-0000-0000-00000000000b', 'nudge') $$,
  '42501', null, 'non-friend cannot nudge');
-- Jonah is the requester, so he can't accept his own request.
update public.friendships set status = 'accepted' where requester_id = '00000000-0000-0000-0000-00000000000c';

-- ── Stranger ──
select pg_temp.act_as('00000000-0000-0000-0000-00000000000d');
select is((select count(*)::int from public.habits), 0, 'stranger sees no habits');
select is((select count(*)::int from public.friendships), 0, 'stranger sees no friendships');
select is((select count(*)::int from public.reactions), 0, 'stranger sees no reactions');

-- ── Back to superuser to verify the self-accept attempt failed ──
set local role postgres;
select is(
  (select status from public.friendships where requester_id = '00000000-0000-0000-0000-00000000000c'),
  'pending', 'requester cannot accept their own request');

-- ── Friends page (milestone 4) ──
select ok(not has_column_privilege('authenticated', 'public.reactions', 'created_at', 'insert'), 'reactions.created_at always comes from the default');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
select throws_ok(
  $$ insert into public.reactions (from_user, to_user, kind)
     values ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b', 'cheer') $$,
  '23505', null, 'only one cheer per friend per day');
select lives_ok(
  $$ insert into public.reactions (from_user, to_user, kind)
     values ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b', 'nudge') $$,
  'a nudge is counted separately from a cheer');
select throws_ok(
  $$ insert into public.reactions (from_user, to_user, kind, created_at)
     values ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b', 'cheer', now() - interval '2 days') $$,
  '42501', null, 'senders cannot backdate a reaction to get round the limit');
select throws_ok(
  $$ insert into public.friendships (requester_id, addressee_id, status)
     values ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000d', 'accepted') $$,
  '42501', null, 'a request cannot be created already accepted');
select throws_ok(
  $$ insert into public.friendships (requester_id, addressee_id)
     values ('00000000-0000-0000-0000-00000000000d', '00000000-0000-0000-0000-00000000000a') $$,
  '42501', null, 'a request cannot be sent as someone else');

-- Billy accepts Jonah's request: Jonah now sees Billy's shared habit only.
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b');
update public.friendships set status = 'accepted' where requester_id = '00000000-0000-0000-0000-00000000000c';
select pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
select is((select count(*)::int from public.habits), 1, 'once accepted, the new friend sees shared habits only');

-- Maya removes Billy from her team: his habits are hidden again straight away.
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
delete from public.friendships where requester_id = '00000000-0000-0000-0000-00000000000b' and addressee_id = '00000000-0000-0000-0000-00000000000a';
select is((select count(*)::int from public.habits), 0, 'after unfriending, shared habits are hidden again');

-- A stranger can't delete someone else's friendship.
select pg_temp.act_as('00000000-0000-0000-0000-00000000000d');
delete from public.friendships where requester_id = '00000000-0000-0000-0000-00000000000c';
set local role postgres;
select is((select count(*)::int from public.friendships where requester_id = '00000000-0000-0000-0000-00000000000c'), 1, 'strangers cannot delete other people''s friendships');

-- Declining deletes the request; the addressee is allowed to do that.
insert into public.friendships (requester_id, addressee_id) values ('00000000-0000-0000-0000-00000000000d', '00000000-0000-0000-0000-00000000000b');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b');
delete from public.friendships where requester_id = '00000000-0000-0000-0000-00000000000d' and addressee_id = '00000000-0000-0000-0000-00000000000b' and status = 'pending';
set local role postgres;
select is((select count(*)::int from public.friendships where requester_id = '00000000-0000-0000-0000-00000000000d'), 0, 'the addressee can decline by deleting the request');

-- ── Email reminders ──
select ok(not has_table_privilege('authenticated', 'public.reminder_sends', 'select'), 'users cannot read the reminder log');
select ok(not has_table_privilege('authenticated', 'public.reminder_sends', 'insert'), 'users cannot write to the reminder log');
select is((select email_reminders from public.profiles where id = '00000000-0000-0000-0000-00000000000b'), true, 'email reminders are on by default');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000b');
update public.profiles set email_reminders = false where id = '00000000-0000-0000-0000-00000000000b';
-- Billy tries to turn Maya's reminders off too.
update public.profiles set email_reminders = false where id = '00000000-0000-0000-0000-00000000000a';
set local role postgres;
select is((select email_reminders from public.profiles where id = '00000000-0000-0000-0000-00000000000b'), false, 'users can turn their own reminder emails off');
select is((select email_reminders from public.profiles where id = '00000000-0000-0000-0000-00000000000a'), true, 'users cannot change someone else''s reminder setting');

insert into public.reminder_sends (habit_id, date) values ('10000000-0000-0000-0000-000000000001', '2026-12-08');
delete from public.habits where id = '10000000-0000-0000-0000-000000000001';
select is((select count(*)::int from public.reminder_sends), 0, 'deleting a habit deletes its reminder log');

-- ── Deleting a habit (My habits trash button → deleteHabit) ──
-- The action filters on user_id too, but RLS must stop it on its own.
insert into public.habits (id, user_id, name, emoji, frequency, is_shared) values
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-00000000000b', 'Guitar', '🎸', 'daily', true);
insert into public.check_ins (habit_id, user_id, date) values
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-00000000000b', '2026-12-07'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-00000000000b', '2026-12-08');

-- Jonah is an accepted friend: he can read the shared habit, but not delete it or its check-ins.
select pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
select is((select count(*)::int from public.habits where id = '10000000-0000-0000-0000-000000000003'), 1, 'accepted friend can see the shared habit before trying to delete it');
delete from public.habits where id = '10000000-0000-0000-0000-000000000003';
delete from public.check_ins where habit_id = '10000000-0000-0000-0000-000000000003';
-- A stranger tries both the shared and the private habit.
select pg_temp.act_as('00000000-0000-0000-0000-00000000000d');
delete from public.habits where id in ('10000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000003');
set local role postgres;
select is((select count(*)::int from public.habits where id in ('10000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000003')), 2, 'other users cannot delete someone else''s habits');
select is((select count(*)::int from public.check_ins where habit_id = '10000000-0000-0000-0000-000000000003'), 2, 'friends cannot delete check-ins on a shared habit');

-- Billy deletes his own habit: its check-ins go with it, nothing else does.
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b');
delete from public.habits where id = '10000000-0000-0000-0000-000000000003';
set local role postgres;
select is((select count(*)::int from public.habits where id = '10000000-0000-0000-0000-000000000003'), 0, 'the owner can delete their own habit');
select is((select count(*)::int from public.check_ins where habit_id = '10000000-0000-0000-0000-000000000003'), 0, 'deleting a habit deletes its check-ins');
select is((select count(*)::int from public.check_ins where habit_id = '10000000-0000-0000-0000-000000000002'), 1, 'deleting a habit leaves the owner''s other habits'' check-ins alone');

select * from finish();
rollback;
