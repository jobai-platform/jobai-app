"use client";

import { CheckCircle2, Info, TriangleAlert, XCircle } from "lucide-react";
import React from "react";
import { ToastContainer } from "react-toastify/unstyled";
import type { ToastKind } from "./toast";

const toastConfig = {
  success: {
    icon: CheckCircle2,
    className: "border-success/25 bg-card text-foreground",
    iconClassName: "text-success",
    label: "Succès",
  },
  error: {
    icon: XCircle,
    className: "border-danger/25 bg-card text-foreground",
    iconClassName: "text-danger",
    label: "Erreur",
  },
  warning: {
    icon: TriangleAlert,
    className: "border-warning/25 bg-card text-foreground",
    iconClassName: "text-warning",
    label: "Attention",
  },
  info: {
    icon: Info,
    className: "border-primary/25 bg-card text-foreground",
    iconClassName: "text-primary",
    label: "Information",
  },
} satisfies Record<
  ToastKind,
  {
    icon: typeof CheckCircle2;
    className: string;
    iconClassName: string;
    label: string;
  }
>;

export function Toaster() {
  return (
    <ToastContainer
      aria-label="Notifications Sovrum"
      className="fixed right-4 top-4 z-50 grid max-w-[calc(100vw-2rem)] gap-3 sm:right-6 sm:top-6 sm:max-w-sm"
      closeButton={false}
      hideProgressBar
      limit={3}
      newestOnTop
      position="top-right"
      stacked
      toastClassName="w-full outline-none"
    />
  );
}

export function ToastSurface({
  kind,
  message,
}: {
  kind: ToastKind;
  message: string;
}) {
  const config = toastConfig[kind];
  const Icon = config.icon;

  return (
    <div
      className={`flex w-full min-w-0 items-start gap-3 rounded-card border px-4 py-3 text-sm font-medium shadow-panel ${config.className}`}
      role="status"
    >
      <Icon aria-hidden="true" className={`mt-0.5 h-4 w-4 shrink-0 ${config.iconClassName}`} />
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {config.label}
        </p>
        <p className="mt-1 leading-5">{message}</p>
      </div>
    </div>
  );
}
