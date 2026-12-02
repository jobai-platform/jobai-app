import { describe, expect, it } from "vitest";
import { buildFallbackAvatarUrl } from "./user-avatar";

describe("buildFallbackAvatarUrl", () => {
  it("creates a deterministic GitHub-like identicon data URL", () => {
    const first = buildFallbackAvatarUrl("candidate-1");
    expect(first).toMatch(/^data:image\/svg\+xml,/);
    expect(first).toBe(buildFallbackAvatarUrl("candidate-1"));
  });

  it("creates different patterns for different seeds", () => {
    expect(buildFallbackAvatarUrl("Ada Lovelace")).not.toBe(buildFallbackAvatarUrl("Grace Hopper"));
  });
});
