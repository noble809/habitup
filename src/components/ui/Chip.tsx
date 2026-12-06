import type { ComponentProps } from "react";
import { cn } from "./cn";

type ChipProps = ComponentProps<"span"> & { selected?: boolean };

/** Static chip for metadata (frequency, reminder time…). */
export function Chip({ selected = false, className, ...props }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill border-[1.5px] border-ink px-3 py-1.5 text-label",
        selected ? "bg-ink text-white" : "bg-white text-ink",
        className,
      )}
      {...props}
    />
  );
}

type ChipInputProps = Omit<ComponentProps<"input">, "type"> & {
  type?: "radio" | "checkbox";
  label: string;
};

/** Selectable chip backed by a real radio/checkbox, so it works in forms and with keyboards. */
export function ChipInput({ type = "radio", label, className, ...props }: ChipInputProps) {
  return (
    <label className={cn("relative inline-flex cursor-pointer", className)}>
      <input type={type} className="peer sr-only" {...props} />
      <span
        className={cn(
          "inline-flex min-h-11 items-center rounded-pill border-2 border-ink bg-white px-4 text-label",
          "peer-checked:bg-ink peer-checked:text-white peer-checked:shadow-pop-sm",
          "peer-focus-visible:outline-[2.5px] peer-focus-visible:outline-violet peer-focus-visible:outline-offset-2",
        )}
      >
        {label}
      </span>
    </label>
  );
}
