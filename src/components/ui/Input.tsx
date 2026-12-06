import { useId, type ComponentProps } from "react";
import { cn } from "./cn";

type InputProps = ComponentProps<"input"> & { label: string; error?: string; hint?: string };

export function Input({ label, error, hint, className, id, ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={inputId} className="text-label text-ink">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "min-h-12 rounded-md border-2 bg-white px-4 text-body-m text-ink placeholder:text-ink-soft",
          "transition-shadow focus:border-violet focus:shadow-pop-sm focus:outline-none",
          error ? "border-flame" : "border-ink",
        )}
        {...props}
      />
      {error ? (
        <p id={`${inputId}-error`} className="text-label text-flame" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-label font-normal text-ink-soft">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
