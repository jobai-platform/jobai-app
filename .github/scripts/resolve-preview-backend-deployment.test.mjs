import { describe, expect, it, vi } from "vitest";
import { resolveReadyBackendDeploymentOrigin } from "./resolve-preview-backend-deployment.mjs";

describe("resolve preview backend deployment", () => {
  it("returns the latest ready backend deployment URL for the current branch", async () => {
    const fetchImpl = vi.fn(async (url) => {
      expect(url.searchParams.get("projectId")).toBe("prj_backend");
      expect(url.searchParams.get("teamId")).toBe("team_frontend");
      expect(url.searchParams.get("branch")).toBe("feature/job-126-preview");
      expect(url.searchParams.get("target")).toBe("preview");
      return new Response(JSON.stringify({
        deployments: [{ state: "READY", url: "jobai-api-feature.vercel.app" }],
      }));
    });

    await expect(
      resolveReadyBackendDeploymentOrigin({
        branchName: "feature/job-126-preview",
        fetchImpl,
        maxAttempts: 1,
        projectId: "prj_backend",
        teamId: "team_frontend",
        token: "token",
      }),
    ).resolves.toBe("https://jobai-api-feature.vercel.app");
  });

  it("fails when no ready backend deployment exists", async () => {
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify({ deployments: [] })));

    await expect(
      resolveReadyBackendDeploymentOrigin({
        branchName: "feature/missing-backend",
        fetchImpl,
        intervalMs: 0,
        maxAttempts: 1,
        projectId: "prj_backend",
        teamId: "team_frontend",
        token: "token",
      }),
    ).rejects.toThrow("No READY backend preview deployment found");
  });
});
