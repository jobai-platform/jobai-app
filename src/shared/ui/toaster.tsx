"use client";

import { CheckCircle2, Info, TriangleAlert, XCircle } from "lucide-react";
import React, { useEffect, useState } from "react";
import type { ToastKind } from "./toast";

type ToastMessage = {
  id: number;
  kind: ToastKind;
  message: string;
};

type ToastEvent = CustomEvent<{
  kind: ToastKind;
  message: string;
}>;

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
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    function handleToast(event: Event) {
      const { kind, message } = (event as ToastEvent).detail;
      setToast({
        id: Date.now(),
        kind,
        message,
      });
    }

    window.addEventListener("jobai:toast", handleToast);

    return () => {
      window.removeEventListener("jobai:toast", handleToast);
    };
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timeout = window.setTimeout(() => setToast(null), 4500);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [toast]);

  if (!toast) {
    return null;
  }

  return (
    <div
      aria-live={toast.kind === "error" ? "assertive" : "polite"}
      className="fixed right-4 top-4 z-50 max-w-[calc(100vw-2rem)] sm:right-6 sm:top-6 sm:max-w-sm"
    >
      <ToastSurface kind={toast.kind} message={toast.message} />
    </div>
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
