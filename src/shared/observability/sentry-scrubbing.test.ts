import { describe, expect, it } from "vitest";
import { REDACTED_VALUE, scrubSentryEvent } from "./sentry-scrubbing";

describe("scrubSentryEvent", () => {
  it("removes PII and credentials from nested event data", () => {
    const event = scrubSentryEvent({
      message: "Candidate candidate@sovrum.ch used Bearer secret-token",
      request: {
        headers: { authorization: "Bearer abc.def.ghi" },
        data: { email: "candidate@sovrum.ch", cvMetadata: { filename: "cv.pdf" } },
      },
      contexts: { apiPayload: { phone: "+41 79 000 00 00" } },
    });

    expect(event.message).toBe(`Candidate ${REDACTED_VALUE} used ${REDACTED_VALUE}`);
    expect(event.request).toEqual({
      headers: { authorization: REDACTED_VALUE },
      data: REDACTED_VALUE,
    });
    expect(event.contexts).toEqual({ apiPayload: REDACTED_VALUE });
  });

  it("keeps non-sensitive diagnostic context available", () => {
    const event = scrubSentryEvent({
      level: "error",
      contexts: { feature: "profile" },
      tags: { route: "/profile" },
    });

    expect(event).toEqual({
      level: "error",
      contexts: { feature: "profile" },
      tags: { route: "/profile" },
    });
  });

  it("scrubs sensitive values embedded in URLs", () => {
    const event = scrubSentryEvent({
      request: {
        url: "https://sovrum.ch/reset-password?token=opaque-reset-token&lang=fr",
      },
      message: "OAuth callback failed: /callback?code=auth-code&state=csrf-state",
    });

    expect(event.request.url).toBe(
      "https://sovrum.ch/reset-password?token=%5BFiltered%20by%20Sovrum%5D&lang=fr",
    );
    expect(event.message).toBe(
      "OAuth callback failed: /callback?code=%5BFiltered%20by%20Sovrum%5D&state=%5BFiltered%20by%20Sovrum%5D",
    );
  });

  it("redacts arbitrary request payloads before they reach Sentry", () => {
    const event = scrubSentryEvent({
      request: {
        data: {
          name: "Ada Lovelace",
          phone: "+41 79 000 00 00",
          address: "Rue du Rhône 1, Genève",
          cvText: "Confidential CV content",
        },
      },
    });

    expect(event.request.data).toBe(REDACTED_VALUE);
  });
});
