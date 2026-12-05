import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resolveReadyBackendDeploymentOrigin } from "./resolve-preview-backend-deployment.mjs";

const consoleMethods = ["log", "info", "warn", "error"];
let consoleOutput;
let consoleSpies;

beforeEach(() => {
  consoleOutput = [];
  consoleSpies = consoleMethods.map((method) =>
    vi.spyOn(console, method).mockImplementation((...args) => {
      consoleOutput.push(args.map(String).join(" "));
    }),
  );
});

afterEach(() => {
  consoleSpies.forEach((spy) => spy.mockRestore());
});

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
    ).rejects.toThrow("No READY backend Preview deployment found");
  });

  it("falls back to the develop backend when the feature branch has no deployment", async () => {
    const fetchImpl = vi.fn(async (url) => {
      const branch = url.searchParams.get("branch");
      const target = url.searchParams.get("target");

      if (branch === "feature/missing-backend") {
        expect(target).toBe("preview");
        return new Response(JSON.stringify({ deployments: [] }));
      }

      expect(branch).toBe("develop");
      expect(target).toBe("develop");
      return new Response(JSON.stringify({
        deployments: [{ state: "READY", url: "jobai-api-develop.vercel.app" }],
      }));
    });

    await expect(
      resolveReadyBackendDeploymentOrigin({
        branchName: "feature/missing-backend",
        fallbackAfterAttempts: 1,
        fallbackBranchName: "develop",
        fetchImpl,
        maxAttempts: 1,
        projectId: "prj_backend",
        teamId: "team_frontend",
        token: "token",
      }),
    ).resolves.toBe("https://jobai-api-develop.vercel.app");
    expect(consoleOutput.join("\n")).toBe("Configured fallback Preview deployment selected.");
  });

  it("does not fall back when the feature backend deployment failed", async () => {
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify({
      deployments: [{ id: "failed-feature", state: "ERROR" }],
    })));

    await expect(
      resolveReadyBackendDeploymentOrigin({
        branchName: "feature/broken-backend",
        fallbackAfterAttempts: 1,
        fallbackBranchName: "develop",
        fetchImpl,
        maxAttempts: 1,
        projectId: "prj_backend",
        teamId: "team_frontend",
        token: "token",
      }),
    ).rejects.toThrow("Backend Preview deployment failed.");
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("does not expose an error response body when deployment lookup fails", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response("sensitive backend error", { status: 500 }),
    );

    const result = resolveReadyBackendDeploymentOrigin({
      branchName: "feature/job-162-preview",
      fetchImpl,
      maxAttempts: 1,
      projectId: "prj_backend",
      teamId: "team_frontend",
      token: "synthetic-token",
    });

    await expect(result).rejects.toThrow("Failed to list backend deployments: 500");
    expect(consoleOutput.join("\n")).not.toContain("sensitive backend error");
  });

  it("does not expose sensitive deployment metadata in logs or errors", async () => {
    const sensitiveUrl =
      "jobai-api-preview.vercel.app/?token=synthetic-token&signature=synthetic-signature";
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({
        deployments: [{ state: "BUILDING", url: sensitiveUrl }],
      })),
    );

    const result = resolveReadyBackendDeploymentOrigin({
      branchName: "feature/job-162-preview",
      fetchImpl,
      maxAttempts: 1,
      projectId: "prj_backend",
      teamId: "team_frontend",
      token: "synthetic-token",
    });

    await expect(result).rejects.toThrow("No READY backend Preview deployment found.");
    expect(consoleOutput.join("\n")).not.toMatch(
      /Authorization|Cookie|Set-Cookie|synthetic-token|synthetic-signature|token=|signature=/i,
    );
  });

  it("rejects a signed READY deployment URL without exposing it", async () => {
    const sensitiveUrl =
      "https://jobai-api-preview.vercel.app/?secret=synthetic-secret&auth=synthetic-auth";
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({
        deployments: [{ state: "READY", url: sensitiveUrl }],
      })),
    );

    const result = resolveReadyBackendDeploymentOrigin({
      branchName: "feature/job-162-preview",
      fetchImpl,
      maxAttempts: 1,
      projectId: "prj_backend",
      teamId: "team_frontend",
      token: "synthetic-token",
    });

    await expect(result).rejects.toThrow("Invalid Preview deployment URL.");
    expect(consoleOutput.join("\n")).not.toMatch(
      /synthetic-secret|synthetic-auth|secret=|auth=/i,
    );
  });

  it("does not expose an invalid JSON response body", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response("<html>stack trace synthetic-token</html>", { status: 502 }),
    );

    await expect(
      resolveReadyBackendDeploymentOrigin({
        branchName: "feature/job-162-preview",
        fetchImpl,
        maxAttempts: 1,
        projectId: "prj_backend",
        teamId: "team_frontend",
        token: "synthetic-token",
      }),
    ).rejects.toThrow("Failed to list backend deployments: 502");
    expect(consoleOutput.join("\n")).not.toMatch(/stack trace|synthetic-token/i);
  });

  it("does not propagate failed deployment metadata", async () => {
    const sensitiveDeployment = {
      id: "synthetic-deployment-id",
      state: "ERROR",
      inspectorUrl:
        "https://vercel.com/project/deployments/synthetic?token=synthetic-token&signature=synthetic-signature",
      headers: {
        authorization: "Bearer synthetic-jwt",
        cookie: "session=synthetic-cookie",
      },
      body: {
        email: "candidate@example.invalid",
        phone: "+41 00 000 00 00",
      },
      stack: "Error: synthetic stack trace",
    };
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({ deployments: [sensitiveDeployment] })),
    );

    const result = resolveReadyBackendDeploymentOrigin({
      branchName: "feature/job-162-preview",
      fetchImpl,
      maxAttempts: 1,
      projectId: "prj_backend",
      teamId: "team_frontend",
      token: "synthetic-token",
    });

    await expect(result).rejects.toThrow("Backend Preview deployment failed.");
    const output = consoleOutput.join("\n");
    expect(output).not.toMatch(
      /inspectorUrl|synthetic-deployment-id|synthetic-token|synthetic-signature|synthetic-jwt|synthetic-cookie|candidate@example\.invalid|\+41|synthetic stack trace/i,
    );
  });
});
