import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "My habits" };

export default function Page() {
  return <ComingSoon title="My habits" emoji="✅" blurb="All your habits in one place. Coming soon!" />;
}
