import { describe, expect, it } from "vitest";
import { safeNextRedirect } from "./safe-next-redirect";

describe("safeNextRedirect", () => {
  it.each([
    ["https://evil.com", "/overview"],
    ["//evil.com", "/overview"],
    ["/login", "/overview"],
    ["/application", "/overview"],
    ["/app.evil", "/overview"],
    ["", "/overview"],
    [null, "/overview"],
    [undefined, "/overview"],
    ["/app", "/overview"],
    ["/app/profile", "/profile"],
    ["/app/profile?tab=security", "/profile?tab=security"],
    ["/overview", "/overview"],
    ["/overview?tab=security", "/overview?tab=security"],
    ["/profile", "/profile"],
    ["/profile?tab=security", "/profile?tab=security"],
    ["/search-agent", "/search-agent"],
  ])("maps %s to %s", (next, expected) => {
    expect(safeNextRedirect(next)).toBe(expected);
  });
});
