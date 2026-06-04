import React from "react";
import { toast } from "react-toastify/unstyled";
import { ToastSurface } from "./toaster";

export type ToastKind = "success" | "error" | "warning" | "info";

export function showToast(kind: ToastKind, message: string) {
  toast(React.createElement(ToastSurface, { kind, message }), {
    ariaLabel: message,
    autoClose: 4500,
    closeButton: false,
    hideProgressBar: true,
    pauseOnFocusLoss: true,
    pauseOnHover: true,
    position: "top-right",
    type: kind,
  });
}
