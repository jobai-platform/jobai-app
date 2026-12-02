import { describe, expect, it } from "vitest";
import { isRemoteAvatarUrl } from "./avatar-url";

describe("isRemoteAvatarUrl", () => {
  it("accepts LinkedIn and other HTTPS avatar URLs", () => {
    expect(isRemoteAvatarUrl("https://media.licdn.com/dms/image/avatar.jpg")).toBe(true);
  });

  it("keeps internal avatar paths on the authenticated asset flow", () => {
    expect(isRemoteAvatarUrl("/api/v1/users/candidate-1/avatar")).toBe(false);
    expect(isRemoteAvatarUrl(null)).toBe(false);
  });
});
