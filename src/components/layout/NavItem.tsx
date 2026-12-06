"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui/cn";
import { isActive, type NavEntry } from "./nav";

export function NavItem({ item }: { item: NavEntry }) {
  const active = isActive(usePathname(), item.href);
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-12 w-[216px] items-center gap-3 rounded-md px-4 text-body-m font-bold transition-colors",
        active ? "border-2 border-ink bg-violet text-white shadow-pop-sm" : "border-2 border-transparent hover:bg-violet-soft",
      )}
    >
      <span aria-hidden>{item.icon}</span>
      {item.label}
    </Link>
  );
}
