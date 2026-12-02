import * as Sentry from "@sentry/nextjs";

export const onRequestError = Sentry.captureRequestError;

export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "edge") {
    const { initializeSentry } = await import("@/shared/observability/sentry-config");
    initializeSentry();
    return;
  }

  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { initializeSentry } = await import("@/shared/observability/sentry-config");
    initializeSentry();
  }
}
