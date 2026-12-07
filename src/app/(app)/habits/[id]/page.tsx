import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth";
import { getHabitDetail } from "@/lib/habit-detail";
import { t } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { HabitDetailView } from "@/components/habits/HabitDetailView";

export async function generateMetadata({ params }: PageProps<"/habits/[id]">): Promise<Metadata> {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.from("habits").select("name").eq("id", id).maybeSingle();
  return { title: data?.name ?? t.habits.fallbackTitle };
}

export default async function HabitDetailPage({ params, searchParams }: PageProps<"/habits/[id]">) {
  const { id } = await params;
  const { month } = await searchParams;
  const profile = await getCurrentProfile();
  const detail = await getHabitDetail(profile, id, typeof month === "string" ? month : undefined);
  return <HabitDetailView d={detail} />;
}
