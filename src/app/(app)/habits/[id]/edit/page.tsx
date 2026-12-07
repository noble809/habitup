import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { updateHabit } from "@/app/(app)/actions";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { HabitForm } from "@/components/habits/HabitForm";
import { ArchiveToggle, DeleteHabitButton } from "@/components/habits/HabitActions";

export const metadata: Metadata = { title: "Edit habit" };

export default async function EditHabitPage({ params }: PageProps<"/habits/[id]/edit">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const { data: habit } = await supabase.from("habits").select("*").eq("id", id).eq("user_id", profile.id).maybeSingle();
  if (!habit) notFound();

  return (
    <div className="mx-auto flex max-w-[620px] flex-col gap-6">
      <div className="rounded-xl border-[2.5px] border-ink bg-white p-5 shadow-pop-lg md:p-8">
        <HabitForm habit={habit} action={updateHabit.bind(null, habit.id)} />
      </div>

      <section aria-labelledby="manage" className="rounded-xl border-2 border-dashed border-ink p-5 md:p-6">
        <h2 id="manage" className="font-display text-h3">
          Take a break?
        </h2>
        <p className="mt-1 text-body-m text-ink-soft">
          Archiving hides this habit from Today but keeps every check-in. You can bring it back any time.
        </p>
        <div className="mt-4 flex flex-col items-start gap-3">
          <ArchiveToggle habitId={habit.id} archived={Boolean(habit.archived_at)} />
          <DeleteHabitButton habitId={habit.id} name={habit.name} />
        </div>
      </section>
    </div>
  );
}
