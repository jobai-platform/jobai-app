import * as React from "react";
import { cn } from "@/shared/lib/cn";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, id, label, ...props }, ref) => {
    const inputId = id ?? props.name;
    const errorId = error && inputId ? `${inputId}-error` : undefined;

    return (
      <div className="space-y-2">
        {label ? (
          <label className="text-sm font-semibold text-foreground" htmlFor={inputId}>
            {label}
          </label>
        ) : null}
        <input
          aria-describedby={errorId}
          aria-invalid={Boolean(error)}
          className={cn(
            "h-11 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:shadow-focus-ring",
            error && "border-danger focus:border-danger",
            className,
          )}
          id={inputId}
          ref={ref}
          {...props}
        />
        {error ? (
          <p className="text-sm font-medium text-danger" id={errorId}>
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";
