import * as Sentry from "@sentry/nextjs";
import { scrubSentryEvent } from "./sentry-scrubbing";

const SENTRY_ENVIRONMENTS = ["develop", "production"] as const;
type SentryEnvironment = (typeof SENTRY_ENVIRONMENTS)[number];

export function getSentryEnvironment(): SentryEnvironment | undefined {
  const environment = process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT;
  return SENTRY_ENVIRONMENTS.includes(environment as SentryEnvironment)
    ? (environment as SentryEnvironment)
    : undefined;
}

export function isSentryEnabled(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SENTRY_DSN &&
      process.env.NODE_ENV === "production" &&
      getSentryEnvironment() &&
      process.env.NEXT_PUBLIC_SENTRY_ENABLED !== "false",
  );
}

export function initializeSentry(): void {
  if (!isSentryEnabled()) {
    return;
  }

  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    environment: getSentryEnvironment(),
    enabled: true,
    sendDefaultPii: false,
    beforeSend(event) {
      return scrubSentryEvent(event);
    },
  });
}
