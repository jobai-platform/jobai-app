export type ToastKind = "success" | "error" | "warning" | "info";

export function showToast(kind: ToastKind, message: string) {
  window.dispatchEvent(
    new CustomEvent("jobai:toast", {
      detail: {
        kind,
        message,
      },
    }),
  );
}
