-- One cheer and one nudge per friend per day, so nudges can't turn into spam.
--
-- "Day" is the UTC date of created_at: the index needs an immutable
-- expression, and a reaction is between two people who may be in different
-- timezones anyway.

-- Keep the earliest reaction of each (sender, receiver, kind, day) before
-- adding the index, in case duplicates were already sent.
delete from public.reactions r
using public.reactions keep
where r.from_user = keep.from_user
  and r.to_user = keep.to_user
  and r.kind = keep.kind
  and (r.created_at at time zone 'UTC')::date = (keep.created_at at time zone 'UTC')::date
  and (r.created_at, r.id) > (keep.created_at, keep.id);

create unique index reactions_once_per_day_idx on public.reactions (
  from_user, to_user, kind, ((created_at at time zone 'UTC')::date)
);

-- Senders could otherwise backdate created_at to get round the limit.
-- created_at always comes from its default now.
revoke insert on public.reactions from authenticated;
grant insert (from_user, to_user, habit_id, kind) on public.reactions to authenticated;
