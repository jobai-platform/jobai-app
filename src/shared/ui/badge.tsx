import * as React from "react";
import { cn } from "@/shared/lib/cn";

type BadgeTone = "neutral" | "blue" | "green" | "amber";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "border-border bg-muted text-muted-foreground",
  blue: "border-primary/20 bg-primary/10 text-primary",
  green: "border-success/20 bg-success/10 text-success",
  amber: "border-warning/20 bg-warning/10 text-warning",
};

export function Badge({
  className,
  tone = "neutral",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-1 text-xs font-semibold",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
