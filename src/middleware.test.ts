import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { SESSION_MARKER_COOKIE, SESSION_MARKER_VALUE } from "@/shared/auth/session-marker";
import { middleware } from "./middleware";

function request(path: string, cookie?: string) {
  return new NextRequest(`https://sovrum.ch${path}`, {
    headers: cookie ? { cookie } : undefined,
  });
}

describe("middleware candidate guard", () => {
  it("redirects unauthenticated candidate routes to login with next", () => {
    const response = middleware(request("/profile?tab=cv"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://sovrum.ch/login?next=%2Fprofile%3Ftab%3Dcv",
    );
  });

  it("redirects legacy app routes to the clean candidate path", () => {
    const response = middleware(
      request("/app/profile?tab=cv", `${SESSION_MARKER_COOKIE}=${SESSION_MARKER_VALUE}`),
    );

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://sovrum.ch/profile?tab=cv");
  });

  it("allows candidate routes with the session marker cookie", () => {
    const response = middleware(
      request("/profile", `${SESSION_MARKER_COOKIE}=${SESSION_MARKER_VALUE}`),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });

  it("does not guard public routes", () => {
    const response = middleware(request("/login"));

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });
});
