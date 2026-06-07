import { describe, expect, it, vi } from "vitest";
import { waitForPreviewBackend } from "./wait-for-preview-backend.mjs";

describe("wait for preview backend", () => {
  it("uses the Vercel automation bypass secret for protected deployments", async () => {
    const fetchImpl = vi.fn(async (_url, options) => {
      expect(options.headers).toEqual({
        "x-vercel-protection-bypass": "bypass-secret",
      });
      return new Response("ok", { status: 200 });
    });

    await expect(
      waitForPreviewBackend({
        backendUrl: "https://backend-preview.vercel.app",
        bypassSecret: "bypass-secret",
        fetchImpl,
        maxAttempts: 1,
      }),
    ).resolves.toBe("https://backend-preview.vercel.app/health");
  });

  it("fails immediately when the bypass secret is missing", async () => {
    const fetchImpl = vi.fn();

    await expect(
      waitForPreviewBackend({
        backendUrl: "https://backend-preview.vercel.app",
        fetchImpl,
      }),
    ).rejects.toThrow("Missing VERCEL_AUTOMATION_BYPASS_SECRET");
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
