"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui/cn";
import { t } from "@/lib/i18n";
import { isActive } from "./nav";

const LEFT = [
  { href: "/", label: t.nav.today, icon: "🏠" },
  { href: "/calendar", label: t.nav.calendar, icon: "📅" },
];
const RIGHT = [
  { href: "/friends", label: t.nav.friends, icon: "👯" },
  { href: "/wrap", label: t.nav.wrapShort, icon: "🎁" },
];

function Tab({ href, label, icon }: { href: string; label: string; icon: string }) {
  const active = isActive(usePathname(), href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-13 flex-1 flex-col items-center justify-center gap-0.5 rounded-md text-caps normal-case tracking-normal",
        active ? "bg-violet-soft text-violet" : "text-ink-soft",
      )}
    >
      <span aria-hidden className="text-h3">
        {icon}
      </span>
      {label}
    </Link>
  );
}

/** Mobile bottom navigation with the centre "+" (opens New habit). */
export function TabBar() {
  return (
    <nav
      aria-label={t.nav.main}
      className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-1 border-t-2 border-ink bg-white px-3 pt-2 pb-[max(env(safe-area-inset-bottom),12px)] md:hidden"
    >
      {LEFT.map((t) => (
        <Tab key={t.href} {...t} />
      ))}
      <Link
        href="/habits/new"
        aria-label={t.common.newHabitTitle}
        className="pop-press mx-1 -mt-6 flex size-15 shrink-0 items-center justify-center rounded-lg border-[2.5px] border-ink bg-lime font-display text-h1 shadow-pop-md"
      >
        +
      </Link>
      {RIGHT.map((t) => (
        <Tab key={t.href} {...t} />
      ))}
    </nav>
  );
}
