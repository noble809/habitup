import "server-only";
import type { CurrentProfile } from "./auth";
import { createClient } from "./supabase/server";
import { addDays, localDate, monthKey, parseMonth, shiftMonth, todayIn, type ISODate } from "./dates";
import { toStreakHabit } from "./habits";
import { buildMonthOverview, type MonthOverview, type OverviewHabit } from "./calendar-overview";

export interface CalendarPageData {
  today: ISODate;
  year: number;
  month: number;
  prev: string | null;
  next: string | null;
  /** Habits for the filter chips (active ones, plus archived ones that overlap this month). */
  habits: { id: string; name: string; emoji: string }[];
  /** Selected habit id, or null for "all habits". */
  habitId: string | null;
  overview: MonthOverview;
}

type YM = { year: number; month: number };
const key = (ym: YM) => ym.year * 12 + ym.month;
const ymOf = (iso: ISODate): YM => ({ year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) });

/** The Calendar page: one month across all habits, or one habit when `?habit=` is set. */
export async function getCalendarPageData(
  profile: CurrentProfile,
  params: { month?: string; habit?: string },
): Promise<CalendarPageData> {
  const supabase = await createClient();
  const tz = profile.timezone;
  const today = todayIn(tz);
  const current = ymOf(today);

  const { data: rows } = await supabase
    .from("habits")
    .select("*")
    .eq("user_id", profile.id)
    .order("created_at");
  const all = (rows ?? []).map((h) => ({
    row: h,
    streak: toStreakHabit(h, tz),
    archivedOn: h.archived_at ? localDate(h.archived_at, tz) : null,
  }));

  // Months you can browse: from the oldest habit to now.
  const first = all.length ? ymOf(all[0].streak.createdOn) : current;
  const requested = parseMonth(params.month) ?? current;
  const shown = key(requested) > key(current) ? current : key(requested) < key(first) ? first : requested;
  const monthStart = `${monthKey(shown)}-01`;
  const monthEnd = `${monthKey(shiftMonth(shown, 1))}-01`;

  // Only habits that existed during this month.
  const inMonth = all.filter(
    (h) => h.streak.createdOn < monthEnd && (!h.archivedOn || h.archivedOn >= monthStart),
  );
  const selected = inMonth.find((h) => h.row.id === params.habit) ?? null;
  const listed = selected ? [selected] : inMonth;

  // Check-ins from the Monday before the month, so x-per-week weeks that start
  // in the previous month are counted right for "due today".
  const ids = listed.map((h) => h.row.id);
  const { data: checks } = ids.length
    ? await supabase
        .from("check_ins")
        .select("habit_id, date")
        .in("habit_id", ids)
        .gte("date", addDays(monthStart, -7))
        .lt("date", monthEnd)
    : { data: [] };

  const doneBy = new Map<string, Set<ISODate>>();
  for (const c of checks ?? []) {
    const set = doneBy.get(c.habit_id) ?? new Set<ISODate>();
    set.add(c.date);
    doneBy.set(c.habit_id, set);
  }

  const habits: OverviewHabit[] = listed.map((h) => ({
    id: h.row.id,
    name: h.row.name,
    emoji: h.row.emoji,
    streak: h.streak,
    archivedOn: h.archivedOn,
    done: doneBy.get(h.row.id) ?? new Set(),
  }));

  return {
    today,
    ...shown,
    prev: key(shown) > key(first) ? monthKey(shiftMonth(shown, -1)) : null,
    next: key(shown) < key(current) ? monthKey(shiftMonth(shown, 1)) : null,
    habits: inMonth.map((h) => ({ id: h.row.id, name: h.row.name, emoji: h.row.emoji })),
    habitId: selected?.row.id ?? null,
    overview: buildMonthOverview({ habits, year: shown.year, month: shown.month, today }),
  };
}

