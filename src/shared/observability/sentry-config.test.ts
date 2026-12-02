import { afterEach, describe, expect, it, vi } from "vitest";
import { getSentryEnvironment, isSentryEnabled } from "./sentry-config";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Sentry environment gating", () => {
  it.each(["develop", "production"])("accepts the %s environment", (environment) => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SENTRY_DSN", "https://example@sentry.io/1");
    vi.stubEnv("NEXT_PUBLIC_SENTRY_ENVIRONMENT", environment);

    expect(getSentryEnvironment()).toBe(environment);
    expect(isSentryEnabled()).toBe(true);
  });

  it.each(["preview", "local", "test", ""])("rejects the %s environment", (environment) => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SENTRY_DSN", "https://example@sentry.io/1");
    vi.stubEnv("NEXT_PUBLIC_SENTRY_ENVIRONMENT", environment);

    expect(getSentryEnvironment()).toBeUndefined();
    expect(isSentryEnabled()).toBe(false);
  });

  it("stays disabled outside production builds", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_SENTRY_DSN", "https://example@sentry.io/1");
    vi.stubEnv("NEXT_PUBLIC_SENTRY_ENVIRONMENT", "develop");

    expect(isSentryEnabled()).toBe(false);
  });
});
