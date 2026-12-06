import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";

export const metadata: Metadata = { title: "Your squad" };

export default function Page() {
  return <ComingSoon title="Your squad" emoji="👯" blurb="Friends, cheers and nudges are coming in the next milestone." />;
}
