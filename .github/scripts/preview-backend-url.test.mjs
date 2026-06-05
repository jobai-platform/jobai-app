import { describe, expect, it } from "vitest";
import { resolvePreviewBackendUrl, slugifyBranch } from "./preview-backend-url.mjs";

describe("preview backend URL resolution", () => {
  it("turns feature branch names into DNS-safe preview labels", () => {
    expect(slugifyBranch("feature/job-126-preview_backend"))
      .toBe("feature-job-126-preview-backend");
  });

  it("strips accents and collapses separator runs", () => {
    expect(slugifyBranch("Feature/À-é---Preview"))
      .toBe("feature-a-e-preview");
  });

  it("keeps long branch labels within DNS limits with a hash suffix", () => {
    const slug = slugifyBranch(
      "feature/this-is-a-very-long-branch-name-that-needs-to-be-shortened-for-preview-dns-labels",
    );

    expect(slug.length).toBeLessThanOrEqual(63);
    expect(slug).toMatch(/^feature-this-is-a-very-long-branch-name-that-needs-to-[a-f0-9]{8}$/);
  });

  it("resolves the default preview backend origin", () => {
    expect(resolvePreviewBackendUrl({ branchName: "feature/job-126-preview" }))
      .toBe("https://feature-job-126-preview.preview-api.sovrum.dev");
  });

  it("supports a custom preview backend domain", () => {
    expect(
      resolvePreviewBackendUrl({
        branchName: "feature/job-126-preview",
        domain: "https://preview-api.example.test/",
      }),
    ).toBe("https://feature-job-126-preview.preview-api.example.test");
  });
});
