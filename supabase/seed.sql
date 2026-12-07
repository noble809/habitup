-- Local dev seed. Runs on `npx supabase db reset`.
-- Demo logins (password for all: habitup123):
--   billy@habitup.test, maya@habitup.test, jonah@habitup.test, aisha@habitup.test

do $$
declare
  u record;
begin
  for u in
    select * from (values
      ('00000000-0000-0000-0000-0000000000b1'::uuid, 'billy@habitup.test', 'billy', 'Billy'),
      ('00000000-0000-0000-0000-0000000000a1'::uuid, 'maya@habitup.test',  'maya',  'Maya'),
      ('00000000-0000-0000-0000-0000000000c1'::uuid, 'jonah@habitup.test', 'jonah', 'Jonah'),
      ('00000000-0000-0000-0000-0000000000d1'::uuid, 'aisha@habitup.test', 'aisha', 'Aisha')
    ) as t(id, email, username, display_name)
  loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
      extensions.crypt('habitup123', extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}',
      jsonb_build_object('username', u.username, 'display_name', u.display_name, 'timezone', 'Europe/London'),
      now() - interval '60 days', now(), '', '', '', ''
    );
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), u.id, u.id::text,
      jsonb_build_object('sub', u.id::text, 'email', u.email), 'email', now(), now(), now());
  end loop;
end $$;

update public.profiles set avatar_color = 'sky'  where username = 'billy';
update public.profiles set avatar_color = 'pink' where username = 'maya';
update public.profiles set avatar_color = 'sun'  where username = 'jonah';
update public.profiles set avatar_color = 'lime' where username = 'aisha';

-- Billy's habits
insert into public.habits (id, user_id, name, emoji, frequency, days_of_week, times_per_week, goal_text, reminder_time, is_shared, created_at) values
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000b1', 'Drink 2L water',    '💧', 'daily',      null,    null, 'every day',      null,    true,  now() - interval '50 days'),
  ('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000b1', 'Morning run',       '🏃', 'x_per_week', null,    3,    '5 km',           '07:00', true,  now() - interval '40 days'),
  ('20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-0000000000b1', 'Read 20 pages',     '📚', 'daily',      null,    null, 'finish 12 books', null,   true,  now() - interval '30 days'),
  ('20000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-0000000000b1', 'Study Spanish',     '🇪🇸', 'weekdays',  null,    null, '15 min a day',   '18:30', true,  now() - interval '20 days'),
  ('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-0000000000b1', 'No phone after 11pm','🌙', 'daily',     null,    null, null,             '22:45', false, now() - interval '1 day');

update public.habits
set goal_text = 'Run 100 km this term', goal_target = 100, goal_unit = 'km', goal_period = 'by_date',
    goal_starts_on = current_date - 40, goal_ends_on = current_date + 20, amount_per_check_in = 5
where id = '20000000-0000-0000-0000-000000000002';

update public.habits
set goal_target = 12, goal_period = 'month'
where id = '20000000-0000-0000-0000-000000000003';

-- Check-ins for the last N days (skipping a few so streaks look real)
insert into public.check_ins (habit_id, user_id, date)
select h.id, h.user_id, d::date
from public.habits h
cross join generate_series(current_date - 45, current_date - 1, interval '1 day') d
where h.user_id = '00000000-0000-0000-0000-0000000000b1'
  and d::date >= h.created_at::date
  and (
    (h.name = 'Drink 2L water')
    or (h.name = 'Morning run' and extract(isodow from d) in (1, 3, 5))
    or (h.name = 'Read 20 pages' and d::date > current_date - 16)
    or (h.name = 'Study Spanish' and extract(isodow from d) < 6 and d::date > current_date - 10)
    or (h.name = 'No phone after 11pm' and d::date = current_date - 1)
  )
on conflict do nothing;

update public.check_ins set amount = 5 where habit_id = '20000000-0000-0000-0000-000000000002';

-- Friends' habits (shared) + check-ins
insert into public.habits (user_id, name, emoji, frequency, is_shared, created_at)
select p.id, x.name, x.emoji, 'daily', true, now() - interval '50 days'
from public.profiles p
cross join (values ('Stretch', '🧘'), ('Code 30 min', '💻'), ('Walk 10k steps', '👟')) as x(name, emoji)
where p.username in ('maya', 'jonah', 'aisha');

insert into public.check_ins (habit_id, user_id, date)
select h.id, h.user_id, d::date
from public.habits h
join public.profiles p on p.id = h.user_id
cross join generate_series(current_date - 20, current_date, interval '1 day') d
where p.username in ('maya', 'aisha')
on conflict do nothing;

insert into public.friendships (requester_id, addressee_id, status) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000a1', 'accepted'),
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000b1', 'accepted'),
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', 'pending');

insert into public.reactions (from_user, to_user, kind, created_at) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000b1', 'cheer', now() - interval '2 hours');
