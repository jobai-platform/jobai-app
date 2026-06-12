import * as React from "react";
import { cn } from "@/shared/lib/cn";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  description?: string;
  error?: string;
  endAdornment?: React.ReactNode;
  requiredLabel?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      description,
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
    const descriptionId = description && inputId ? `${inputId}-description` : undefined;
    const errorId = error && inputId ? `${inputId}-error` : undefined;
    const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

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
        {description ? (
          <p className="text-sm leading-5 text-muted-foreground" id={descriptionId}>
            {description}
          </p>
        ) : null}
        <div className="relative">
          <input
            aria-describedby={describedBy}
            aria-invalid={Boolean(error)}
            aria-required={requiredLabel || props["aria-required"]}
            className={cn(
              "h-12 w-full rounded-control border border-border bg-card px-control-x py-control-y text-[16px] text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:opacity-75 sm:text-sm",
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
