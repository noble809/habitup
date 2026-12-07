import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.comingSoon.wrap.title };

export default function Page() {
  return <ComingSoon title={t.comingSoon.wrap.title} emoji="🎁" blurb={t.comingSoon.wrap.blurb} />;
}
