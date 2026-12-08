import "server-only";
import type { CurrentProfile } from "./auth";
import { createClient } from "./supabase/server";
import { getFriendIds } from "./friends";
import { addDays, isISODate, localDate, startOfWeek, todayIn, type ISODate } from "./dates";
import { toStreakHabit } from "./habits";
import { buildWeeklyWrap, rankLeaderboard, type WeeklyWrap, type WrapHabit } from "./wrap";

export interface WrapPageData {
  wrap: WeeklyWrap;
  prev: ISODate | null;
  next: ISODate | null;
  /** Ranked on shared habits only, so private habits never show up as a number. */
  leaderboard: ReturnType<typeof rankLeaderboard>;
}

/**
 * The last full week (Mon–Sun) by default, or `?week=` (any date in the week),
 * kept between the oldest habit's week and last week.
 */
export async function getWrapPageData(profile: CurrentProfile, weekParam: string | undefined): Promise<WrapPageData> {
  const supabase = await createClient();
  const tz = profile.timezone;
  const today = todayIn(tz);
  const lastWeek = addDays(startOfWeek(today), -7);

  const [{ data: rows }, { data: checks }, friendIds] = await Promise.all([
    supabase.from("habits").select("*").eq("user_id", profile.id).order("created_at"),
    supabase.from("check_ins").select("habit_id, date").eq("user_id", profile.id),
    getFriendIds(profile.id),
  ]);

  const doneBy = new Map<string, Set<ISODate>>();
  for (const c of checks ?? []) {
    const set = doneBy.get(c.habit_id) ?? new Set<ISODate>();
    set.add(c.date);
    doneBy.set(c.habit_id, set);
  }

  const habits: WrapHabit[] = (rows ?? []).map((h) => ({
    id: h.id,
    name: h.name,
    emoji: h.emoji,
    streak: toStreakHabit(h, tz),
    archivedOn: h.archived_at ? localDate(h.archived_at, tz) : null,
    done: doneBy.get(h.id) ?? new Set(),
    reminderTime: h.reminder_time,
  }));

  const first = habits.length ? startOfWeek(habits[0].streak.createdOn) : lastWeek;
  const requested = weekParam && isISODate(weekParam) ? startOfWeek(weekParam) : lastWeek;
  const monday = requested > lastWeek ? lastWeek : requested < first ? (first > lastWeek ? lastWeek : first) : requested;
  const sunday = addDays(monday, 6);

  const wrap = buildWeeklyWrap({ habits, monday, today });

  // Leaderboard: shared-habit check-ins for you and your friends that week.
  const sharedIds = new Set((rows ?? []).filter((h) => h.is_shared).map((h) => h.id));
  const myCount = (checks ?? []).filter(
    (c) => sharedIds.has(c.habit_id) && c.date >= monday && c.date <= sunday,
  ).length;

  let friends: { id: string; name: string; avatarColor: string; count: number }[] = [];
  if (friendIds.length) {
    // RLS only returns friends' check-ins on shared habits.
    const [{ data: people }, { data: theirs }] = await Promise.all([
      supabase.from("profiles").select("id, username, display_name, avatar_color").in("id", friendIds),
      supabase
        .from("check_ins")
        .select("user_id")
        .in("user_id", friendIds)
        .gte("date", monday)
        .lte("date", sunday),
    ]);
    friends = (people ?? []).map((p) => ({
      id: p.id,
      name: p.display_name ?? p.username,
      avatarColor: p.avatar_color,
      count: (theirs ?? []).filter((c) => c.user_id === p.id).length,
    }));
  }

  const leaderboard = friends.length
    ? rankLeaderboard([
        ...friends.map((f) => ({ ...f, isMe: false })),
        {
          id: profile.id,
          name: profile.display_name ?? profile.username,
          avatarColor: profile.avatar_color,
          count: myCount,
          isMe: true,
        },
      ])
    : [];

  return {
    wrap,
    prev: monday > first ? addDays(monday, -7) : null,
    next: monday < lastWeek ? addDays(monday, 7) : null,
    leaderboard,
  };
}
