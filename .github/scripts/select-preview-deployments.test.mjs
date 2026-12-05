import { describe, expect, it } from "vitest";
import { selectPreviewDeployments } from "./select-preview-deployments.mjs";

const base = {
  projectId: "prj_frontend",
  target: "preview",
  meta: { githubCommitRef: "feature/job-152-preview" },
};

describe("selectPreviewDeployments", () => {
  it("returns no deployments when the API response is empty", () => {
    expect(
      selectPreviewDeployments({
        deployments: [],
        expectedBranch: "feature/job-152-preview",
        expectedProjectId: "prj_frontend",
      }),
    ).toEqual([]);
  });

  it("selects multiple matching Preview deployments", () => {
    const deployments = [{ uid: "frontend-1", ...base }, { uid: "frontend-2", ...base }];
    expect(
      selectPreviewDeployments({
        deployments,
        expectedBranch: "feature/job-152-preview",
        expectedProjectId: "prj_frontend",
      }).map(({ uid }) => uid),
    ).toEqual(["frontend-1", "frontend-2"]);
  });

  it("rejects Production deployments even when project and branch match", () => {
    expect(
      selectPreviewDeployments({
        deployments: [{ uid: "production-1", ...base, target: "production" }],
        expectedBranch: "feature/job-152-preview",
        expectedProjectId: "prj_frontend",
      }),
    ).toEqual([]);
  });

  it("rejects deployments from another project or branch", () => {
    expect(
      selectPreviewDeployments({
        deployments: [
          { uid: "wrong-project", ...base, projectId: "prj_other" },
          { uid: "wrong-branch", ...base, meta: { githubCommitRef: "feature/other" } },
        ],
        expectedBranch: "feature/job-152-preview",
        expectedProjectId: "prj_frontend",
      }),
    ).toEqual([]);
  });
});
