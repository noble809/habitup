"use client";

import { motion } from "framer-motion";

/** Lime arc on a white track with an ink outer ring (design.md §4). */
export function ProgressRing({
  value,
  label,
  size = 120,
  stroke = 14,
}: {
  value: number;
  label: string;
  size?: number;
  stroke?: number;
}) {
  const r = (size - stroke) / 2 - 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, Math.max(0, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r + stroke / 2} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-white)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-lime)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
        <circle cx={size / 2} cy={size / 2} r={r - stroke / 2} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} />
      </svg>
      <span aria-hidden className="absolute inset-0 flex items-center justify-center font-display text-h2 font-extrabold">
        {label}
      </span>
    </div>
  );
}
