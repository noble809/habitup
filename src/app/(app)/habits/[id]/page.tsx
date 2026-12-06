import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Habit detail" };

export default function Page() {
  return <ComingSoon title="Habit detail" emoji="📈" blurb="Streak stats and the consistency calendar are coming in milestone 3." />;
}
