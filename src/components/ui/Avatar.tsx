import { cn } from "./cn";

const fills: Record<string, string> = {
  violet: "bg-violet text-white",
  lime: "bg-lime",
  flame: "bg-flame text-white",
  pink: "bg-pink",
  sky: "bg-sky",
  sun: "bg-sun",
};

const sizes = { sm: "size-8 text-caps", md: "size-11 text-label", lg: "size-13 text-body-m font-bold" } as const;

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts.length === 1 ? parts[0][0] : parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({
  name,
  color = "sky",
  size = "md",
  className,
}: {
  name: string;
  color?: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-pill border-2 border-ink font-display font-bold",
        fills[color] ?? fills.sky,
        sizes[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
