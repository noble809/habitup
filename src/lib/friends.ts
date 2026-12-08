import "server-only";
import { cache } from "react";
import { createClient } from "./supabase/server";
import type { CurrentProfile } from "./auth";
import { addDays, todayIn, type ISODate } from "./dates";
import { toStreakHabit } from "./habits";
import { computeStreaks, isDueToday } from "./streaks";
import { buildActivityFeed, type ActivityEvent, type FeedReaction } from "./activity";

export interface SquadMember {
  id: string;
  /** The friendships row, for unfriending. */
  friendshipId: string;
  name: string;
  username: string;
  avatarColor: string;
  done: number;
  total: number;
  streak: number;
  /** Shared, active habits (RLS only returns shared ones). */
  habits: { id: string; name: string; emoji: string }[];
  /** Reactions already sent to this friend today (one of each per day). */
  sentToday: { cheer: boolean; nudge: boolean };
}

export interface PendingRequest {
  id: string;
  person: { id: string; name: string; username: string; avatarColor: string };
  createdAt: string;
}

export interface FriendsPageData {
  incoming: PendingRequest[];
  outgoing: PendingRequest[];
  friends: SquadMember[];
  activity: ActivityEvent[];
}

/** Days of friends' check-ins to load: enough for current streaks and the feed. */
const HISTORY_DAYS = 120;
const FEED_DAYS = 7;

/** Every friendships row the user is part of (RLS: participants only). Cached per request. */
const loadFriendships = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("friendships")
    .select("id, requester_id, addressee_id, status, created_at")
    .in("status", ["pending", "accepted"])
    .order("created_at", { ascending: false });
  return data ?? [];
});

const otherId = (f: { requester_id: string; addressee_id: string }, me: string) =>
  f.requester_id === me ? f.addressee_id : f.requester_id;

/** Ids of the user's accepted friends. Cached per request. */
export const getFriendIds = cache(async (userId: string): Promise<string[]> => {
  const rows = await loadFriendships();
  return rows.filter((f) => f.status === "accepted").map((f) => otherId(f, userId));
});

function groupDates(rows: { habit_id: string; date: string }[]): Map<string, Set<ISODate>> {
  const map = new Map<string, Set<ISODate>>();
  for (const r of rows) {
    const set = map.get(r.habit_id) ?? new Set<ISODate>();
    set.add(r.date);
    map.set(r.habit_id, set);
  }
  return map;
}

/** UTC midnight today: the reactions "once per day" index uses the UTC date. */
function utcDayStart(now: Date): string {
  return `${now.toISOString().slice(0, 10)}T00:00:00Z`;
}

/**
 * Accepted friends with today's progress, plus the raw rows the activity feed
 * needs. Cached per request so Today and Friends share one set of queries.
 */
const loadSquad = cache(async (userId: string, nowMs: number) => {
  const now = new Date(nowMs);
  const friendships = (await loadFriendships()).filter((f) => f.status === "accepted");
  const friendIds = friendships.map((f) => otherId(f, userId));
  if (friendIds.length === 0) return { members: [], profiles: [], habits: [], checks: [] };
  const supabase = await createClient();

  const [{ data: profiles }, { data: habits }, { data: checks }, { data: sent }] = await Promise.all([
    supabase.from("profiles").select("id, username, display_name, avatar_color, timezone").in("id", friendIds),
    supabase
      .from("habits")
      .select("*")
      .in("user_id", friendIds)
      .is("archived_at", null)
      .order("created_at", { ascending: true }),
    supabase
      .from("check_ins")
      .select("habit_id, date, created_at")
      .in("user_id", friendIds)
      .gte("date", addDays(todayIn("UTC", now), -HISTORY_DAYS)),
    supabase
      .from("reactions")
      .select("to_user, kind")
      .eq("from_user", userId)
      .gte("created_at", utcDayStart(now)),
  ]);

  const doneByHabit = groupDates(checks ?? []);
  const sentSet = new Set((sent ?? []).map((r) => `${r.to_user}:${r.kind}`));

  const members: SquadMember[] = (profiles ?? [])
    .map((p) => {
      const friendToday = todayIn(p.timezone, now);
      const own = (habits ?? []).filter((h) => h.user_id === p.id);
      let done = 0;
      let total = 0;
      let streak = 0;
      for (const row of own) {
        const h = toStreakHabit(row, p.timezone);
        const dates = doneByHabit.get(row.id) ?? new Set<ISODate>();
        streak = Math.max(streak, computeStreaks(h, dates, friendToday).current);
        if (!isDueToday(h, friendToday, dates)) continue;
        total += 1;
        if (dates.has(friendToday)) done += 1;
      }
      return {
        id: p.id,
        friendshipId: friendships.find((f) => otherId(f, userId) === p.id)?.id ?? "",
        name: p.display_name ?? p.username,
        username: p.username,
        avatarColor: p.avatar_color,
        done,
        total,
        streak,
        habits: own.map((h) => ({ id: h.id, name: h.name, emoji: h.emoji })),
        sentToday: { cheer: sentSet.has(`${p.id}:cheer`), nudge: sentSet.has(`${p.id}:nudge`) },
      };
    })
    .sort(
      (a, b) =>
        b.done / Math.max(1, b.total) - a.done / Math.max(1, a.total) || a.name.localeCompare(b.name),
    );

  return { members, profiles: profiles ?? [], habits: habits ?? [], checks: checks ?? [] };
});

/** Accepted friends with their progress today (shared habits only — RLS enforces this). */
export async function getSquadToday(userId: string, now: Date = new Date()): Promise<SquadMember[]> {
  return (await loadSquad(userId, now.getTime())).members;
}

export async function getFriendsPageData(profile: CurrentProfile, now: Date = new Date()): Promise<FriendsPageData> {
  const me = profile.id;
  const supabase = await createClient();
  const pending = (await loadFriendships()).filter((f) => f.status === "pending");

  const [squad, { data: pendingProfiles }, { data: reactionRows }] = await Promise.all([
    loadSquad(me, now.getTime()),
    pending.length
      ? supabase
          .from("profiles")
          .select("id, username, display_name, avatar_color")
          .in("id", pending.map((f) => otherId(f, me)))
      : Promise.resolve({ data: [] }),
    supabase
      .from("reactions")
      // RLS already limits this to reactions the user sent or received.
      .select("id, from_user, to_user, kind, created_at")
      .gte("created_at", new Date(now.getTime() - FEED_DAYS * 86_400_000).toISOString())
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const byId = new Map((pendingProfiles ?? []).map((p) => [p.id, p]));
  const toRequest = (f: (typeof pending)[number]): PendingRequest[] => {
    const p = byId.get(otherId(f, me));
    if (!p) return [];
    return [
      {
        id: f.id,
        person: { id: p.id, name: p.display_name ?? p.username, username: p.username, avatarColor: p.avatar_color },
        createdAt: f.created_at,
      },
    ];
  };

  const tzById = new Map(squad.profiles.map((p) => [p.id, p.timezone]));
  const activity = buildActivityFeed({
    meId: me,
    now,
    days: FEED_DAYS,
    friends: squad.members.map((m) => ({ id: m.id, name: m.name, avatarColor: m.avatarColor })),
    habits: squad.habits.map((h) => ({
      id: h.id,
      userId: h.user_id,
      name: h.name,
      emoji: h.emoji,
      createdAt: h.created_at,
      streak: toStreakHabit(h, tzById.get(h.user_id) ?? profile.timezone),
    })),
    checkIns: squad.checks.map((c) => ({ habitId: c.habit_id, date: c.date, createdAt: c.created_at })),
    reactions: (reactionRows ?? [])
      .filter((r): r is typeof r & { kind: FeedReaction["kind"] } => r.kind === "cheer" || r.kind === "nudge")
      .map((r) => ({ id: r.id, fromUser: r.from_user, toUser: r.to_user, kind: r.kind, createdAt: r.created_at })),
  });

  return {
    incoming: pending.filter((f) => f.addressee_id === me).flatMap(toRequest),
    outgoing: pending.filter((f) => f.requester_id === me).flatMap(toRequest),
    friends: squad.members,
    activity,
  };
}
