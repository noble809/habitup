-- HabitUp initial schema + Row Level Security (docs/project.md §7).
-- Every table has RLS enabled. Friends can only read habits / check-ins where
-- habits.is_shared = true AND the friendship is accepted.

-- ───────────────────────────── Tables ─────────────────────────────

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique
    check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text check (char_length(display_name) <= 40),
  avatar_color text not null default 'sky'
    check (avatar_color in ('violet', 'lime', 'flame', 'pink', 'sky', 'sun')),
  timezone text not null default 'Europe/London',
  created_at timestamptz not null default now()
);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  emoji text not null check (char_length(emoji) between 1 and 16),
  frequency text not null
    check (frequency in ('daily', 'weekdays', 'x_per_week', 'custom')),
  days_of_week int[]                       -- for 'custom' (0 = Mon … 6 = Sun)
    check (days_of_week is null or days_of_week <@ array[0, 1, 2, 3, 4, 5, 6]),
  times_per_week int check (times_per_week between 1 and 7),
  goal_text text check (char_length(goal_text) <= 80),
  goal_target numeric check (goal_target > 0),
  goal_unit text check (char_length(goal_unit) <= 20),
  reminder_time time,                      -- null = no reminder
  is_shared boolean not null default true,
  grace_days int not null default 7 check (grace_days between 0 and 30),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  constraint custom_needs_days check (
    frequency <> 'custom' or coalesce(array_length(days_of_week, 1), 0) > 0
  ),
  constraint x_per_week_needs_times check (
    frequency <> 'x_per_week' or times_per_week is not null
  )
);

create index habits_user_id_idx on public.habits (user_id);

create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  date date not null,                      -- the user's local date
  amount numeric check (amount >= 0),      -- optional, for quantity goals
  created_at timestamptz not null default now(),
  unique (habit_id, date)
);

create index check_ins_user_date_idx on public.check_ins (user_id, date);

create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles (id) on delete cascade,
  addressee_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  unique (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);

-- Only one friendship row per pair, whichever direction it was sent in.
create unique index friendships_pair_idx on public.friendships (
  least(requester_id, addressee_id), greatest(requester_id, addressee_id)
);
create index friendships_addressee_idx on public.friendships (addressee_id);

create table public.reactions (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references public.profiles (id) on delete cascade,
  to_user uuid not null references public.profiles (id) on delete cascade,
  habit_id uuid references public.habits (id) on delete set null,
  kind text not null check (kind in ('cheer', 'nudge')),
  created_at timestamptz not null default now(),
  check (from_user <> to_user)
);

create index reactions_to_user_idx on public.reactions (to_user, created_at desc);

-- ───────────────────────────── Helpers ─────────────────────────────

-- True when a and b have an accepted friendship (either direction).
-- SECURITY DEFINER so policies can call it without recursing into the
-- friendships policies; it only ever returns a boolean.
create or replace function public.are_friends(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and ((f.requester_id = a and f.addressee_id = b)
        or (f.requester_id = b and f.addressee_id = a))
  );
$$;

revoke all on function public.are_friends(uuid, uuid) from public, anon;
grant execute on function public.are_friends(uuid, uuid) to authenticated;

-- Lets the sign-up form check a username before the account exists.
create or replace function public.username_available(name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (select 1 from public.profiles where username = lower(name));
$$;

revoke all on function public.username_available(text) from public;
grant execute on function public.username_available(text) to anon, authenticated;

-- Create a profile row whenever someone signs up (email or Google).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  base text;
  candidate text;
  tz text := coalesce(meta ->> 'timezone', 'Europe/London');
begin
  base := lower(regexp_replace(
    coalesce(meta ->> 'username', split_part(new.email, '@', 1), 'friend'),
    '[^a-zA-Z0-9_]', '', 'g'));
  base := left(base, 14);
  if char_length(base) < 3 then
    base := base || 'pal';
  end if;

  candidate := base;
  while exists (select 1 from public.profiles where username = candidate) loop
    candidate := base || floor(random() * 100000)::int::text;
  end loop;

  if not exists (select 1 from pg_catalog.pg_timezone_names where name = tz) then
    tz := 'Europe/London';
  end if;

  insert into public.profiles (id, username, display_name, avatar_color, timezone)
  values (
    new.id,
    candidate,
    left(coalesce(meta ->> 'display_name', meta ->> 'full_name', meta ->> 'name', candidate), 40),
    (array['violet', 'lime', 'flame', 'pink', 'sky', 'sun'])[1 + floor(random() * 6)::int],
    tz
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────────── RLS ─────────────────────────────

alter table public.profiles enable row level security;
alter table public.habits enable row level security;
alter table public.check_ins enable row level security;
alter table public.friendships enable row level security;
alter table public.reactions enable row level security;

-- profiles: any signed-in user can read public fields; only you can edit yours.
create policy "profiles: signed-in users can read"
  on public.profiles for select to authenticated
  using (true);

create policy "profiles: update own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Usernames, names, colours and timezone are editable; id and created_at are not.
revoke update on public.profiles from authenticated;
grant update (username, display_name, avatar_color, timezone) on public.profiles to authenticated;

-- habits: owner has full access; accepted friends can read shared habits.
create policy "habits: owner full access"
  on public.habits for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "habits: friends read shared"
  on public.habits for select to authenticated
  using (is_shared and public.are_friends((select auth.uid()), user_id));

-- check_ins: owner has full access (and can only log against their own
-- habits); accepted friends can read check-ins of shared habits.
create policy "check_ins: owner full access"
  on public.check_ins for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.habits h
      where h.id = habit_id and h.user_id = (select auth.uid())
    )
  );

create policy "check_ins: friends read shared"
  on public.check_ins for select to authenticated
  using (
    exists (
      select 1 from public.habits h
      where h.id = habit_id
        and h.is_shared
        and public.are_friends((select auth.uid()), h.user_id)
    )
  );

-- friendships: only the two people involved can see a row; anyone can send a
-- pending request as themselves; only the addressee can accept/decline;
-- either side can remove it (cancel / unfriend).
create policy "friendships: participants read"
  on public.friendships for select to authenticated
  using ((select auth.uid()) in (requester_id, addressee_id));

create policy "friendships: send request"
  on public.friendships for insert to authenticated
  with check (requester_id = (select auth.uid()) and status = 'pending');

create policy "friendships: addressee responds"
  on public.friendships for update to authenticated
  using (addressee_id = (select auth.uid()))
  with check (addressee_id = (select auth.uid()) and status in ('accepted', 'declined'));

create policy "friendships: participants delete"
  on public.friendships for delete to authenticated
  using ((select auth.uid()) in (requester_id, addressee_id));

-- Only the status column can ever change, so the addressee can't rewrite
-- who the request came from.
revoke update on public.friendships from authenticated;
grant update (status) on public.friendships to authenticated;

-- reactions: you can cheer/nudge accepted friends as yourself; only the
-- sender and receiver can read them.
create policy "reactions: send to friends"
  on public.reactions for insert to authenticated
  with check (from_user = (select auth.uid()) and public.are_friends(from_user, to_user));

create policy "reactions: sender and receiver read"
  on public.reactions for select to authenticated
  using ((select auth.uid()) in (from_user, to_user));

-- Nothing is readable or writable without signing in.
revoke all on public.profiles, public.habits, public.check_ins, public.friendships, public.reactions from anon;
