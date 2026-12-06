-- RLS privacy checks. Run with: npx supabase test db
-- Covers the most important rule: friends only see habits where
-- is_shared = true AND the friendship is accepted.
begin;
create extension if not exists pgtap with schema extensions;

select plan(16);

-- Users: billy, maya (accepted friend), jonah (pending), stranger
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000b', 'billy@test.dev',  '{"username":"billy"}'),
  ('00000000-0000-0000-0000-00000000000a', 'maya@test.dev',   '{"username":"maya"}'),
  ('00000000-0000-0000-0000-00000000000c', 'jonah@test.dev',  '{"username":"jonah"}'),
  ('00000000-0000-0000-0000-00000000000d', 'stranger@test.dev', '{"username":"stranger"}');

select is((select count(*)::int from public.profiles), 4, 'signup trigger creates profiles');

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
reset role;
select is(
  (select status from public.friendships where requester_id = '00000000-0000-0000-0000-00000000000c'),
  'pending', 'requester cannot accept their own request');

select * from finish();
rollback;
