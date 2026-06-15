import { describe, expect, it } from "vitest";
import { safeNextRedirect } from "./safe-next-redirect";

describe("safeNextRedirect", () => {
  it.each([
    ["https://evil.com", "/profile"],
    ["//evil.com", "/profile"],
    ["/login", "/profile"],
    ["/application", "/profile"],
    ["/app.evil", "/profile"],
    ["", "/profile"],
    [null, "/profile"],
    [undefined, "/profile"],
    ["/app", "/profile"],
    ["/app/profile", "/profile"],
    ["/app/profile?tab=security", "/profile?tab=security"],
    ["/profile", "/profile"],
    ["/profile?tab=security", "/profile?tab=security"],
    ["/search-agent", "/search-agent"],
  ])("maps %s to %s", (next, expected) => {
    expect(safeNextRedirect(next)).toBe(expected);
  });
});
