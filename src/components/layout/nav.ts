import { t } from "@/lib/i18n";

export interface NavEntry {
  href: string;
  label: string;
  icon: string;
}

/** Sidebar order (design.md §4, Sidebar). */
export const NAV: NavEntry[] = [
  { href: "/", label: t.nav.today, icon: "🏠" },
  { href: "/habits", label: t.nav.habits, icon: "✅" },
  { href: "/calendar", label: t.nav.calendar, icon: "📅" },
  { href: "/friends", label: t.nav.friends, icon: "👯" },
  { href: "/wrap", label: t.nav.wrap, icon: "🎁" },
  { href: "/reminders", label: t.nav.reminders, icon: "⏰" },
];

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
