"use client";

import { motion } from "framer-motion";
import { cn } from "./cn";

/** Outlined pill track with an outlined fill: sky for goals, lime when complete, sun when partial. */
export function ProgressBar({
  value,
  tone,
  label,
  className,
}: {
  value: number;
  tone?: "sky" | "lime" | "sun";
  label: string;
  className?: string;
}) {
  const pct = Math.min(1, Math.max(0, value));
  const fill = tone ?? (pct >= 1 ? "lime" : "sky");
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct * 100)}
      className={cn("h-4 overflow-hidden rounded-pill border-2 border-ink bg-sky-soft", className)}
    >
      <motion.div
        className={cn(
          "h-full rounded-pill",
          pct > 0 && "border-r-2 border-ink",
          fill === "lime" ? "bg-lime" : fill === "sun" ? "bg-sun" : "bg-sky",
        )}
        initial={{ width: 0 }}
        animate={{ width: `${pct * 100}%` }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
    </div>
  );
}
