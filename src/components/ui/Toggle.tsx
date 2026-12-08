import type { ComponentProps } from "react";
import { cn } from "./cn";

/** 52 × 30 switch backed by a real checkbox (works in forms + keyboard). */
export function Toggle({ label, className, ...props }: Omit<ComponentProps<"input">, "type"> & { label: string }) {
  return (
    <label className={cn("relative inline-flex min-h-12 cursor-pointer items-center", className)}>
      <input type="checkbox" role="switch" className="peer sr-only" aria-label={label} {...props} />
      <span
        aria-hidden
        className={cn(
          "relative h-[30px] w-[52px] rounded-pill border-2 border-ink bg-line-soft transition-colors",
          "peer-checked:bg-lime peer-focus-visible:outline-[2.5px] peer-focus-visible:outline-violet peer-focus-visible:outline-offset-2",
          "after:absolute after:top-[3px] after:left-[3px] after:size-5 after:rounded-pill after:border-2 after:border-ink after:bg-white after:transition-transform",
          "peer-checked:after:translate-x-[22px]",
        )}
      />
    </label>
  );
}
