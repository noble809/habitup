import type { WeeklyWrap } from "@/lib/wrap";
import { formatTime } from "@/lib/dates";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { t } from "@/lib/i18n";

const l = t.wrap.love;

/** "À chouchouter": the weakest habit of the week and one small idea (Figma 06). */
export function NeedsLove({ habit }: { habit: WeeklyWrap["needsLove"] }) {
  return (
    <Card tone="pink-soft" className="flex h-full flex-col">
      <h2 className="text-caps uppercase">
        <span aria-hidden>💗</span> {l.label}
      </h2>
      {habit ? (
        <>
          <p className="mt-2 font-display text-h2">
            <span aria-hidden>{habit.emoji}</span> {habit.name}
          </p>
          <p className="mt-1 text-body-m text-ink-soft">
            {l.score(habit.done, habit.due)}{" "}
            {habit.reminderTime ? l.tipReminder(formatTime(habit.reminderTime)) : l.tipNoReminder}
          </p>
          <ButtonLink href={`/habits/${habit.id}/edit`} variant="secondary" className="mt-auto self-start max-md:mt-4">
            {habit.reminderTime ? l.changeReminder : l.addReminder}
          </ButtonLink>
        </>
      ) : (
        <p className="mt-2 text-body-m">{l.allGood}</p>
      )}
    </Card>
  );
}
