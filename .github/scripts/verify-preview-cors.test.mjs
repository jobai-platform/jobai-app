import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { verifyPreviewCors } from "./verify-preview-cors.mjs";

const consoleMethods = ["log", "info", "warn", "error"];
let consoleOutput;
let consoleSpies;

beforeEach(() => {
  consoleOutput = [];
  consoleSpies = consoleMethods.map((method) =>
    vi.spyOn(console, method).mockImplementation((...args) => {
      consoleOutput.push(args.map(String).join(" "));
    }),
  );
});

afterEach(() => {
  consoleSpies.forEach((spy) => spy.mockRestore());
});

describe("verify preview CORS", () => {
  it("reports the rejected frontend origin without the backend response body", async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(new Response("ok", { status: 200 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: "synthetic-token",
            candidate: "candidate@example.invalid",
            phone: "+41 00 000 00 00",
            stack: "Error: synthetic stack trace",
          }),
          {
          headers: {
            "access-control-allow-credentials": "true",
            "authorization": "Bearer synthetic-jwt",
            "cookie": "session=synthetic-cookie",
            "set-cookie": "session=synthetic-cookie",
            "x-api-key": "synthetic-api-key",
          },
          status: 400,
          statusText: "Bad Request",
          },
        ),
      );

    await expect(
      verifyPreviewCors({
        apiBaseUrl: "https://backend-preview.vercel.app/api/v1",
        backendOrigin: "https://backend-preview.vercel.app",
        bypassSecret: "bypass-secret",
        fetchImpl,
        frontendPreviewUrl: "https://frontend-preview.vercel.app",
      }),
    ).rejects.toThrow(
      "CORS preflight failed: 400.",
    );
    expect(consoleOutput.join("\n")).not.toMatch(
      /Authorization|Cookie|Set-Cookie|synthetic-token|candidate@example\.invalid|\+41|synthetic-jwt|synthetic-cookie|synthetic-api-key|stack trace/i,
    );
  });

  it("accepts the exact credentialed frontend origin", async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(new Response("ok", { status: 200 }))
      .mockResolvedValueOnce(
        new Response(null, {
          headers: {
            "access-control-allow-credentials": "true",
            "access-control-allow-origin": "https://frontend-preview.vercel.app",
          },
          status: 200,
        }),
      );

    await expect(
      verifyPreviewCors({
        apiBaseUrl: "https://backend-preview.vercel.app/api/v1",
        backendOrigin: "https://backend-preview.vercel.app",
        bypassSecret: "bypass-secret",
        fetchImpl,
        frontendPreviewUrl: "https://frontend-preview.vercel.app",
      }),
    ).resolves.toBeUndefined();
    expect(consoleOutput.join("\n")).toBe(
      "Verified Preview backend health.\nVerified Preview CORS origin.\nVerified Preview API route.",
    );
    expect(consoleOutput.join("\n")).not.toMatch(
      /token=|signature=|secret=|auth=|synthetic-token|synthetic-signature|synthetic-secret|synthetic-auth/i,
    );
  });

  it("uses a generic error when Preview verification configuration is missing", async () => {
    await expect(
      verifyPreviewCors({
        apiBaseUrl: "https://backend-preview.vercel.app/api/v1",
        backendOrigin: "https://backend-preview.vercel.app",
        frontendPreviewUrl: "https://frontend-preview.vercel.app",
      }),
    ).rejects.toThrow("Missing Preview verification configuration.");
    expect(consoleOutput.join("\n")).not.toMatch(/VERCEL_AUTOMATION_BYPASS_SECRET/i);
  });

  it.each([
    "https://preview.example.com/path?token=x",
    "https://preview.example.com/path?TOKEN=x",
    "https://preview.example.com/path?signature=x",
    "https://preview.example.com/path?secret=x",
    "https://preview.example.com/path?auth=x",
    "https://preview.example.com/path?api_key=x",
    "https://user:password@preview.example.com/path",
    "https://preview.example.com/path#token=x",
    "https://preview.example.com/path?sig%6Eature=x",
  ])("rejects sensitive Preview URL %s without exposing it", async (sensitiveUrl) => {
    await expect(
      verifyPreviewCors({
        apiBaseUrl: "https://backend-preview.example.com/api/v1",
        backendOrigin: "https://backend-preview.example.com",
        bypassSecret: "synthetic-bypass-secret",
        fetchImpl: vi.fn(),
        frontendPreviewUrl: sensitiveUrl,
      }),
    ).rejects.toThrow("Invalid Preview URL.");

    const output = consoleOutput.join("\n");
    expect(output).not.toContain(sensitiveUrl);
    expect(output).not.toMatch(
      /token|signature|secret|auth|api_key|password|synthetic-bypass-secret/i,
    );
  });

  it.each([
    "https://preview.example.com/profile",
    "https://preview.example.com/app/profile?state=pending",
    "https://preview.example.com/checkout/return",
  ])("accepts valid Preview URL %s", async (validUrl) => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(new Response("ok", { status: 200 }))
      .mockResolvedValueOnce(
        new Response(null, {
          headers: {
            "access-control-allow-credentials": "true",
            "access-control-allow-origin": new URL(validUrl).origin,
          },
          status: 200,
        }),
      );

    await expect(
      verifyPreviewCors({
        apiBaseUrl: "https://backend-preview.example.com/api/v1",
        backendOrigin: "https://backend-preview.example.com",
        bypassSecret: "synthetic-bypass-secret",
        fetchImpl,
        frontendPreviewUrl: validUrl,
      }),
    ).resolves.toBeUndefined();
  });
});
