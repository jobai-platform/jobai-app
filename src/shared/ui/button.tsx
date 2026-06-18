import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/shared/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/95",
  secondary: "border border-border bg-card text-foreground hover:border-primary/40 hover:bg-muted/70 active:bg-muted",
  ghost: "text-foreground hover:bg-muted/70 active:bg-muted",
  danger:
    "border border-danger/30 bg-danger/10 text-danger hover:border-danger/40 hover:bg-danger/15 active:bg-danger/20",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-10 px-control-x text-sm",
  lg: "h-12 px-5 text-base",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  loading?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      asChild = false,
      className,
      disabled,
      loading = false,
      size = "md",
      variant = "primary",
      type = "button",
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";
    const isDisabled = disabled || loading;
    const loadingIndicator = loading ? (
      <span
        aria-hidden="true"
        className="h-4 w-4 animate-spin rounded-badge border-2 border-current border-r-transparent opacity-80"
      />
    ) : null;

    return (
      <Comp
        aria-busy={loading || undefined}
        aria-disabled={asChild && isDisabled ? true : undefined}
        className={cn(
          "inline-flex items-center cursor-pointer justify-center whitespace-nowrap font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 select-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-8 rounded-md px-3 text-xs gap-2",
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        data-disabled={asChild && isDisabled ? true : undefined}
        disabled={asChild ? undefined : isDisabled}
        ref={ref}
        type={asChild ? undefined : type}
        {...props}
      >
        {asChild ? children : <>{loadingIndicator}{children}</>}
      </Comp>
    );
  },
);

Button.displayName = "Button";
