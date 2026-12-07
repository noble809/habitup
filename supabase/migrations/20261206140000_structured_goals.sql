-- Structured goals (docs/project.md §5.5).
--
-- A goal is a target over a period:
--   * count goal   — goal_unit is null: progress = number of check-ins ("30 times this month")
--   * amount goal  — goal_unit is set:  progress = sum of check_ins.amount ("100 km by 20 Dec")
-- To keep check-ins one tap, amount goals log `amount_per_check_in` with each
-- check-in (copied onto check_ins.amount so later edits don't rewrite history).

alter table public.habits
  add column goal_period text
    check (goal_period in ('week', 'month', 'by_date')),
  add column goal_starts_on date,
  add column goal_ends_on date,
  add column amount_per_check_in numeric check (amount_per_check_in > 0);

alter table public.habits
  add constraint goal_needs_period check (goal_target is null or goal_period is not null),
  add constraint by_date_needs_dates check (
    goal_period <> 'by_date'
    or (goal_starts_on is not null and goal_ends_on is not null and goal_ends_on >= goal_starts_on)
  ),
  add constraint amount_goal_needs_amount check (
    goal_unit is null or goal_target is null or amount_per_check_in is not null
  );
