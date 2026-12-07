import { ButtonLink } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

/** Placeholder for screens planned in later milestones (docs/project.md §9). */
export function ComingSoon({ title, emoji, blurb }: { title: string; emoji: string; blurb: string }) {
  return (
    <div className="mx-auto max-w-[560px] rounded-xl border-2 border-dashed border-ink bg-white p-10 text-center">
      <p className="text-display-l" aria-hidden>
        {emoji}
      </p>
      <h1 className="mt-3 font-display text-h1">{title}</h1>
      <p className="mt-2 text-body-m text-ink-soft">{blurb}</p>
      <ButtonLink href="/" variant="secondary" className="mt-6">
        {t.common.backToToday}
      </ButtonLink>
    </div>
  );
}
