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

const baseOptions = {
  branchName: "develop",
  projectId: "prj_backend",
  teamId: "team_frontend",
  token: "synthetic-token",
};

describe("resolve preview backend deployment", () => {
  it("uses an explicitly approved backend deployment ID", async () => {
    const fetchImpl = vi.fn(async (url) => {
      expect(url.pathname).toBe("/v13/deployments/dpl_approved123");
      expect(url.searchParams.get("teamId")).toBe("team_frontend");
      return new Response(JSON.stringify({
        id: "dpl_approved123",
        projectId: "prj_backend",
        state: "READY",
        production: false,
        meta: { githubCommitRef: "develop" },
        url: "jobai-api-approved.vercel.app",
      }));
    });

    await expect(
      resolveReadyBackendDeploymentOrigin({
        ...baseOptions,
        backendDeploymentId: "dpl_approved123",
        fetchImpl,
      }),
    ).resolves.toBe("https://jobai-api-approved.vercel.app");
  });

  it("rejects an invalid deployment ID before calling Vercel", async () => {
    const fetchImpl = vi.fn();

    await expect(
      resolveReadyBackendDeploymentOrigin({
        ...baseOptions,
        backendDeploymentId: "not-a-deployment-id",
        fetchImpl,
      }),
    ).rejects.toThrow("Invalid approved backend Preview deployment ID");
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("rejects an explicitly approved Production deployment", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({
        id: "dpl_production123",
        projectId: "prj_backend",
        state: "READY",
        production: true,
        url: "jobai-api-production.vercel.app",
      })),
    );

    await expect(
      resolveReadyBackendDeploymentOrigin({
        ...baseOptions,
        backendDeploymentId: "dpl_production123",
        fetchImpl,
      }),
    ).rejects.toThrow("not a Preview deployment");
  });

  it("rejects an explicitly approved deployment from another branch", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({
        id: "dpl_wrongbranch123",
        projectId: "prj_backend",
        state: "READY",
        production: false,
        meta: { githubCommitRef: "feature/other" },
        url: "jobai-api-wrong-branch.vercel.app",
      })),
    );

    await expect(
      resolveReadyBackendDeploymentOrigin({
        ...baseOptions,
        backendDeploymentId: "dpl_wrongbranch123",
        fetchImpl,
      }),
    ).rejects.toThrow("branch mismatch");
  });

  it("returns the only READY backend deployment for a branch", async () => {
    const fetchImpl = vi.fn(async (url) => {
      expect(url.searchParams.get("branch")).toBe("develop");
      expect(url.searchParams.get("target")).toBe("preview");
      return new Response(JSON.stringify({
        deployments: [{
          state: "READY",
          meta: { githubCommitRef: "develop" },
          url: "jobai-api-develop.vercel.app",
        }],
      }));
    });

    await expect(
      resolveReadyBackendDeploymentOrigin({ ...baseOptions, fetchImpl, maxAttempts: 1 }),
    ).resolves.toBe("https://jobai-api-develop.vercel.app");
  });

  it("rejects ambiguous READY deployments instead of selecting the first one", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({
        deployments: [
          { state: "READY", url: "jobai-api-one.vercel.app" },
          { state: "READY", url: "jobai-api-two.vercel.app" },
        ],
      })),
    );

    await expect(
      resolveReadyBackendDeploymentOrigin({ ...baseOptions, fetchImpl, maxAttempts: 1 }),
    ).rejects.toThrow("Multiple READY backend Preview deployments found");
  });

  it("fails when no READY backend deployment exists", async () => {
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify({ deployments: [] })));

    await expect(
      resolveReadyBackendDeploymentOrigin({
        ...baseOptions,
        branchName: "feature/missing-backend",
        fetchImpl,
        intervalMs: 0,
        maxAttempts: 1,
      }),
    ).rejects.toThrow("No READY backend Preview deployment found");
  });

  it("does not expose an error response body when deployment lookup fails", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response("sensitive backend error", { status: 500 }),
    );

    await expect(
      resolveReadyBackendDeploymentOrigin({ ...baseOptions, fetchImpl, maxAttempts: 1 }),
    ).rejects.toThrow("Failed to list backend deployments: 500");
    expect(consoleOutput.join("\n")).not.toContain("sensitive backend error");
  });

  it("rejects sensitive deployment URLs without exposing them", async () => {
    const sensitiveUrl =
      "https://jobai-api-preview.vercel.app/?secret=synthetic-secret&signature=synthetic-signature";
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({
        deployments: [{ state: "READY", url: sensitiveUrl }],
      })),
    );

    await expect(
      resolveReadyBackendDeploymentOrigin({ ...baseOptions, fetchImpl, maxAttempts: 1 }),
    ).rejects.toThrow("Invalid Preview deployment URL");
    expect(consoleOutput.join("\n")).not.toMatch(
      /synthetic-secret|synthetic-signature|secret=|signature=/i,
    );
  });

  it("does not expose invalid JSON response bodies", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response("<html>stack trace synthetic-token</html>", { status: 502 }),
    );

    await expect(
      resolveReadyBackendDeploymentOrigin({ ...baseOptions, fetchImpl, maxAttempts: 1 }),
    ).rejects.toThrow("Failed to list backend deployments: 502");
    expect(consoleOutput.join("\n")).not.toMatch(/stack trace|synthetic-token/i);
  });
});
