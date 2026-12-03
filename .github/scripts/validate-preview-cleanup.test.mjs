import { describe, expect, it } from "vitest";
import { validateCleanupBranch } from "./validate-preview-cleanup.mjs";

const officialRepository = {
  baseRepositoryFullName: "jobai-platform/jobai-app",
  headRepositoryFullName: "jobai-platform/jobai-app",
  repositoryFullName: "jobai-platform/jobai-app",
};

function validate(branchName, overrides = {}) {
  return validateCleanupBranch({
    ...officialRepository,
    branchName,
    ...overrides,
  });
}

describe("validateCleanupBranch", () => {
  it.each(["develop", "feature/job-152-preview", "bugfix/fix-auth", "chore/cleanup-ci"]) (
    "accepts an approved branch: %s",
    (branchName) => {
      expect(validate(branchName)).toBe(branchName);
    },
  );

  it("rejects an empty branch", () => {
    expect(() => validate("")).toThrow("empty");
  });

  it.each([
    "feature/job 152",
    "feature/job\n152",
    "feature/$(curl evil)",
    "feature/https://evil.example",
    "feature/job;rm -rf",
    "feature/job&&echo",
    "feature/job<redirect>",
    "feature/job..suffix",
  ])("rejects a dangerous branch: %s", (branchName) => {
    expect(() => validate(branchName)).toThrow();
  });

  it("rejects a branch from a fork", () => {
    expect(() =>
      validate("feature/from-fork", {
        headRepositoryFullName: "attacker/jobai-app",
      }),
    ).toThrow("official repository");
  });

  it("rejects a mismatched base repository", () => {
    expect(() =>
      validate("feature/wrong-base", {
        baseRepositoryFullName: "attacker/jobai-app",
      }),
    ).toThrow("official repository");
  });
});
