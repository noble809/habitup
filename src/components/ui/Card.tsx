import type { ComponentProps } from "react";
import { cn } from "./cn";

type CardProps = ComponentProps<"div"> & {
  tone?: "white" | "violet" | "violet-soft" | "sun" | "pink-soft" | "sky-soft" | "lime-soft" | "flame";
  shadow?: "md" | "lg";
};

const tones = {
  white: "bg-white",
  violet: "bg-violet text-white",
  "violet-soft": "bg-violet-soft",
  sun: "bg-sun",
  "pink-soft": "bg-pink-soft",
  "sky-soft": "bg-sky-soft",
  "lime-soft": "bg-lime-soft",
  flame: "bg-flame text-white",
} as const;

export function Card({ tone = "white", shadow = "md", className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-card border-2 border-ink p-4 md:p-6",
        shadow === "lg" ? "shadow-pop-lg" : "shadow-pop-md",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
