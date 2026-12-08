/**
 * "Squad activity" feed (project.md §5.8), built from rows RLS already lets
 * the user read: friends' check-ins and new habits (shared only), plus cheers
 * and nudges the user sent or received. Pure, so it's unit tested.
 */
import type { ISODate } from "./dates";
import { computeStreaks, type StreakHabit } from "./streaks";

/** Streak lengths worth celebrating in the feed. */
export const STREAK_MILESTONES: readonly number[] = [7, 14, 21, 30, 50, 75, 100, 150, 200, 365];

export interface FeedPerson {
  id: string;
  name: string;
  avatarColor: string;
}

export interface FeedHabit {
  id: string;
  userId: string;
  name: string;
  emoji: string;
  createdAt: string;
  streak: StreakHabit;
}

export interface FeedCheckIn {
  habitId: string;
  date: ISODate;
  createdAt: string;
}

export interface FeedReaction {
  id: string;
  fromUser: string;
  toUser: string;
  kind: "cheer" | "nudge";
  createdAt: string;
}

export type ActivityEvent = {
  id: string;
  /** ISO timestamp, used for sorting and "il y a 5 min". */
  at: string;
  /** The friend the event is about (sender or receiver for reactions). */
  friend: FeedPerson;
} & (
  | { kind: "checkIn"; habit: { name: string; emoji: string } }
  | { kind: "milestone"; habit: { name: string; emoji: string }; days: number }
  | { kind: "newHabit"; habit: { name: string; emoji: string } }
  | { kind: "reaction"; reaction: "cheer" | "nudge"; direction: "received" | "sent" }
);

export interface FeedInput {
  meId: string;
  friends: FeedPerson[];
  /** Friends' habits (RLS only returns shared ones). */
  habits: FeedHabit[];
  /** Check-ins for those habits, with enough history to compute streaks. */
  checkIns: FeedCheckIn[];
  /** Reactions the user sent or received. */
  reactions: FeedReaction[];
  now: Date;
  /** How far back the feed goes, in days. */
  days?: number;
  limit?: number;
}

export function isMilestone(days: number): boolean {
  return STREAK_MILESTONES.includes(days);
}

export function buildActivityFeed({
  meId,
  friends,
  habits,
  checkIns,
  reactions,
  now,
  days = 7,
  limit = 20,
}: FeedInput): ActivityEvent[] {
  const since = now.getTime() - days * 24 * 60 * 60 * 1000;
  const recent = (at: string) => {
    const ms = new Date(at).getTime();
    return ms >= since && ms <= now.getTime();
  };
  const people = new Map(friends.map((f) => [f.id, f]));
  const habitsById = new Map(habits.map((h) => [h.id, h]));
  const events: ActivityEvent[] = [];

  // Every check-in date per habit, for streaks as of a given day.
  const datesByHabit = new Map<string, ISODate[]>();
  for (const c of checkIns) {
    const list = datesByHabit.get(c.habitId) ?? [];
    list.push(c.date);
    datesByHabit.set(c.habitId, list);
  }

  for (const h of habits) {
    const friend = people.get(h.userId);
    if (!friend || !recent(h.createdAt)) continue;
    events.push({
      id: `habit:${h.id}`,
      at: h.createdAt,
      friend,
      kind: "newHabit",
      habit: { name: h.name, emoji: h.emoji },
    });
  }

  for (const c of checkIns) {
    if (!recent(c.createdAt)) continue;
    const h = habitsById.get(c.habitId);
    const friend = h && people.get(h.userId);
    if (!h || !friend) continue;
    const habit = { name: h.name, emoji: h.emoji };
    // Streak on the day of this check-in, ignoring later ones.
    const upTo = (datesByHabit.get(h.id) ?? []).filter((d) => d <= c.date);
    const streak = computeStreaks(h.streak, upTo, c.date).current;
    // A milestone only counts on the check-in that reached it, and only once
    // per streak: an x-per-week streak stays the same over a whole week.
    const before = computeStreaks(h.streak, upTo.filter((d) => d !== c.date), c.date).current;
    const id = `${h.id}:${c.date}`;
    if (isMilestone(streak) && streak !== before) {
      events.push({ id: `milestone:${id}`, at: c.createdAt, friend, kind: "milestone", habit, days: streak });
    } else {
      events.push({ id: `checkIn:${id}`, at: c.createdAt, friend, kind: "checkIn", habit });
    }
  }

  for (const r of reactions) {
    if (!recent(r.createdAt)) continue;
    const direction = r.toUser === meId ? "received" : r.fromUser === meId ? "sent" : null;
    const friend = people.get(direction === "received" ? r.fromUser : r.toUser);
    if (!direction || !friend) continue;
    events.push({ id: `reaction:${r.id}`, at: r.createdAt, friend, kind: "reaction", reaction: r.kind, direction });
  }

  return events
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime() || a.id.localeCompare(b.id))
    .slice(0, limit);
}
