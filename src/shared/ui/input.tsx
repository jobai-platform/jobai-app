import * as React from "react";
import { cn } from "@/shared/lib/cn";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  endAdornment?: React.ReactNode;
  requiredLabel?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      endAdornment,
      error,
      id,
      label,
      requiredLabel = false,
      ...props
    },
    ref,
  ) => {
    const inputId = id ?? props.name;
    const errorId = error && inputId ? `${inputId}-error` : undefined;

    return (
      <div className="space-y-2">
        {label ? (
          <label className="text-sm font-semibold text-foreground" htmlFor={inputId}>
            {label}
            {requiredLabel ? (
              <span aria-hidden="true" className="ml-1">
                *
              </span>
            ) : null}
          </label>
        ) : null}
        <div className="relative">
          <input
            aria-describedby={errorId}
            aria-invalid={Boolean(error)}
            aria-required={requiredLabel || props["aria-required"]}
            className={cn(
              "h-12 w-full rounded-md border border-border bg-card px-3 text-[16px] text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:shadow-focus-ring sm:text-sm",
              endAdornment && "pr-12",
              error && "border-danger focus:border-danger",
              className,
            )}
            id={inputId}
            ref={ref}
            {...props}
          />
          {endAdornment ? (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
              {endAdornment}
            </div>
          ) : null}
        </div>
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
