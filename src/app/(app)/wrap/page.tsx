import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Weekly wrap" };

export default function Page() {
  return <ComingSoon title="Weekly wrap" emoji="🎁" blurb="Your week, wrapped. Coming soon!" />;
}
