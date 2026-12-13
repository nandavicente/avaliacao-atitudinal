import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils/utils";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export function TextField({
  id,
  label,
  error,
  className,
  ...props
}: TextFieldProps) {
  const inputId = id ?? props.name;
  const errorId = error && inputId ? `${inputId}-error` : undefined;

  return (
    <div className="grid gap-2">
      <label className="text-sm font-medium" htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={cn(
          "min-h-11 w-full rounded-lg border border-border bg-surface px-3 text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
        {...props}
      />
      {error && (
        <p className="text-sm text-danger" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}