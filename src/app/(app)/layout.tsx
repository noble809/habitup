import { getCurrentProfile } from "@/lib/auth";
import { getTopStreak } from "@/lib/today";
import { Sidebar } from "@/components/layout/Sidebar";
import { TabBar } from "@/components/layout/TabBar";
import { TimezoneSync } from "@/components/layout/TimezoneSync";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const profile = await getCurrentProfile();
  const topStreak = await getTopStreak(profile);

  return (
    <div className="flex min-h-dvh">
      <Sidebar profile={profile} topStreak={topStreak} />
      <main className="min-w-0 flex-1 px-4 pt-6 pb-32 md:px-8 md:pt-10 lg:px-12 md:pb-16">
        <div className="mx-auto max-w-[1080px]">{children}</div>
      </main>
      <TabBar />
      <TimezoneSync current={profile.timezone} />
    </div>
  );
}
