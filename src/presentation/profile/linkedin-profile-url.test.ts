import { describe, expect, it } from "vitest";
import { toLinkedInProfileUrl } from "./candidate-profile-page";

describe("toLinkedInProfileUrl", () => {
  it("keeps a valid LinkedIn profile URL", () => {
    expect(toLinkedInProfileUrl("https://www.linkedin.com/in/ada-lovelace", null)).toBe(
      "https://www.linkedin.com/in/ada-lovelace",
    );
  });

  it("builds a compatibility URL for an OAuth-linked identity", () => {
    expect(toLinkedInProfileUrl(null, "member-123")).toBe(
      "https://www.linkedin.com/in/member-123",
    );
  });

  it("rejects non-LinkedIn URLs", () => {
    expect(toLinkedInProfileUrl("https://example.com/profile", null)).toBeNull();
  });
});
