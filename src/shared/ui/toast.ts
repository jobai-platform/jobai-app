export type ToastKind = "success" | "error";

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
