import { describe, expect, it, vi } from "vitest";
import { verifyPreviewCors } from "./verify-preview-cors.mjs";

describe("verify preview CORS", () => {
  it("reports the rejected frontend origin and backend response", async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(new Response("ok", { status: 200 }))
      .mockResolvedValueOnce(
        new Response("Disallowed CORS origin", {
          headers: {
            "access-control-allow-credentials": "true",
          },
          status: 400,
          statusText: "Bad Request",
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
    ).rejects.toThrow(
      "Frontend origin sent: https://frontend-preview.vercel.app. Backend endpoint: https://backend-preview.vercel.app/api/v1/users/me. Response body: Disallowed CORS origin.",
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
  });
});
