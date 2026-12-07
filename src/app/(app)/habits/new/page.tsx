import type { Metadata } from "next";
import { HabitForm } from "@/components/habits/HabitForm";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.common.newHabitTitle };

export default function NewHabitPage() {
  return (
    <div className="mx-auto max-w-[620px] rounded-xl border-[2.5px] border-ink bg-white p-5 shadow-pop-lg md:p-8">
      <HabitForm />
    </div>
  );
}
