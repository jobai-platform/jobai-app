import { describe, expect, it } from "vitest";
import { toLinkedInProfileUrl } from "./candidate-profile-page";

describe("toLinkedInProfileUrl", () => {
  it("keeps a valid LinkedIn profile URL", () => {
    expect(toLinkedInProfileUrl("https://www.linkedin.com/in/ada-lovelace")).toBe(
      "https://www.linkedin.com/in/ada-lovelace",
    );
  });

  it("does not derive a public profile URL from an OAuth subject identifier", () => {
    expect(toLinkedInProfileUrl(null)).toBeNull();
  });

  it("rejects non-LinkedIn URLs", () => {
    expect(toLinkedInProfileUrl("https://example.com/profile")).toBeNull();
  });
});
