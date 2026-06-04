import React from "react";
import { CheckCircle2, CircleDashed, ShieldCheck, TriangleAlert } from "lucide-react";
import { cn } from "@/shared/lib/cn";

export type Status = "ready" | "draft" | "secured" | "attention" | "blocked";

const statusConfig = {
  ready: {
    icon: CheckCircle2,
    label: "Ready",
    className: "border-success/20 bg-success/10 text-success",
  },
  draft: {
    icon: CircleDashed,
    label: "Draft",
    className: "border-border bg-muted text-muted-foreground",
  },
  secured: {
    icon: ShieldCheck,
    label: "Secured",
    className: "border-primary/20 bg-primary/10 text-primary",
  },
  attention: {
    icon: TriangleAlert,
    label: "Needs review",
    className: "border-warning/20 bg-warning/10 text-warning",
  },
  blocked: {
    icon: TriangleAlert,
    label: "Blocked",
    className: "border-danger/20 bg-danger/10 text-danger",
  },
} satisfies Record<
  Status,
  { icon: typeof CheckCircle2; label: string; className: string }
>;

export function StatusChip({
  className,
  label,
  status,
}: {
  className?: string;
  label?: string;
  status: Status;
}) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-semibold",
        config.className,
        className,
      )}
    >
      <Icon aria-hidden="true" className="h-3.5 w-3.5" />
      {label ?? config.label}
    </span>
  );
}
