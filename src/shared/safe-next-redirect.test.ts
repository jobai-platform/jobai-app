import { describe, expect, it } from "vitest";
import { safeNextRedirect } from "./safe-next-redirect";

describe("safeNextRedirect", () => {
  it.each([
    ["https://evil.com", "/app"],
    ["//evil.com", "/app"],
    ["/login", "/app"],
    ["/application", "/app"],
    ["/app.evil", "/app"],
    ["", "/app"],
    [null, "/app"],
    [undefined, "/app"],
    ["/app", "/app"],
    ["/app/profile", "/app/profile"],
    ["/app/profile?tab=security", "/app/profile?tab=security"],
  ])("maps %s to %s", (next, expected) => {
    expect(safeNextRedirect(next)).toBe(expected);
  });
});
