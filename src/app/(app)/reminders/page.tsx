import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Reminders" };

export default function Page() {
  return <ComingSoon title="Reminders" emoji="⏰" blurb="Reminder settings are coming soon." />;
}
