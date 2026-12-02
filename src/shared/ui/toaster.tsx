"use client";

import { useEffect, useState } from "react";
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

  const tone =
    toast.kind === "success"
      ? "border-success/30 bg-success/10 text-success"
      : "border-danger/30 bg-danger/10 text-danger";

  return (
    <div
      aria-live="polite"
      className={`fixed right-4 top-4 z-50 max-w-[calc(100vw-2rem)] rounded-control border px-4 py-3 text-sm font-medium shadow-panel sm:right-6 sm:top-6 sm:max-w-sm ${tone}`}
      role="status"
    >
      {toast.message}
    </div>
  );
}
