export interface NavEntry {
  href: string;
  label: string;
  icon: string;
}

/** Sidebar order (design.md §4, Sidebar). */
export const NAV: NavEntry[] = [
  { href: "/", label: "Today", icon: "🏠" },
  { href: "/habits", label: "My habits", icon: "✅" },
  { href: "/calendar", label: "Calendar", icon: "📅" },
  { href: "/friends", label: "Friends", icon: "👯" },
  { href: "/wrap", label: "Weekly wrap", icon: "🎁" },
  { href: "/reminders", label: "Reminders", icon: "⏰" },
];

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
