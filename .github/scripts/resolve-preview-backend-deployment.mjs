const DEFAULT_MAX_ATTEMPTS = 30;
const DEFAULT_INTERVAL_MS = 10_000;
const DEFAULT_FALLBACK_AFTER_ATTEMPTS = 3;

export async function resolveReadyBackendDeploymentOrigin({
  branchName,
  fallbackAfterAttempts = DEFAULT_FALLBACK_AFTER_ATTEMPTS,
  fallbackBranchName,
  fallbackTarget = "develop",
  fetchImpl = fetch,
  intervalMs = DEFAULT_INTERVAL_MS,
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
  projectId,
  teamId,
  token,
} = {}) {
  if (!branchName) {
    throw new Error("Missing branch name for backend preview deployment resolution.");
  }

  if (!projectId || !teamId || !token) {
    throw new Error("Missing Vercel backend project, team or token for deployment resolution.");
  }

  let lastState = "not checked";

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const deployments = await listDeployments({
      branchName,
      fetchImpl,
      projectId,
      target: "preview",
      teamId,
      token,
    });
    const readyDeployment = deployments.find((deployment) => deployment.state === "READY");
    const failedDeployment = deployments.find((deployment) => deployment.state === "ERROR");

    if (readyDeployment) {
      return `https://${readyDeployment.url}`;
    }

    if (failedDeployment) {
      throw new Error(
        `Latest backend preview deployment for branch ${branchName} failed: ${failedDeployment.inspectorUrl ?? failedDeployment.id}`,
      );
    }

    if (
      deployments.length === 0 &&
      fallbackBranchName &&
      attempt >= fallbackAfterAttempts
    ) {
      const fallbackDeployments = await listDeployments({
        branchName: fallbackBranchName,
        fetchImpl,
        projectId,
        target: fallbackTarget,
        teamId,
        token,
      });
      const readyFallback = fallbackDeployments.find((deployment) => deployment.state === "READY");

      if (readyFallback) {
        console.error(
          `::warning::No backend preview deployment exists for branch ${branchName}. Using ${fallbackBranchName} backend deployment ${readyFallback.url}.`,
        );
        return `https://${readyFallback.url}`;
      }
    }

    lastState = deployments.length > 0
      ? deployments.map((deployment) => `${deployment.url}:${deployment.state}`).join(", ")
      : "no deployments found";

    console.error(
      `Backend preview deployment not ready (${attempt}/${maxAttempts}) for branch ${branchName}: ${lastState}`,
    );

    if (attempt < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }

  throw new Error(
    `No READY backend preview deployment found for branch ${branchName}. Last state: ${lastState}. Frontend preview deployment is intentionally blocked to avoid calling staging or production by accident.`,
  );
}

async function listDeployments({ branchName, fetchImpl, projectId, target, teamId, token }) {
  const url = new URL("https://api.vercel.com/v6/deployments");
  url.searchParams.set("projectId", projectId);
  url.searchParams.set("teamId", teamId);
  url.searchParams.set("branch", branchName);
  url.searchParams.set("target", target);
  url.searchParams.set("limit", "20");

  const response = await fetchImpl(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Failed to list backend deployments: ${response.status} ${body}`);
  }

  const payload = await response.json();
  return payload.deployments ?? [];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const requiredEnv = ["VERCEL_TOKEN", "VERCEL_ORG_ID", "VERCEL_BACKEND_PROJECT_ID"];
  const missingEnv = requiredEnv.filter((key) => !process.env[key]);

  if (missingEnv.length > 0) {
    throw new Error(`Missing required env vars: ${missingEnv.join(", ")}`);
  }

  const backendOrigin = await resolveReadyBackendDeploymentOrigin({
    branchName: process.env.PREVIEW_BACKEND_BRANCH ?? process.env.GITHUB_REF_NAME,
    fallbackAfterAttempts: Number(
      process.env.PREVIEW_BACKEND_FALLBACK_AFTER_ATTEMPTS ?? DEFAULT_FALLBACK_AFTER_ATTEMPTS,
    ),
    fallbackBranchName: process.env.PREVIEW_BACKEND_FALLBACK_BRANCH,
    fallbackTarget: process.env.PREVIEW_BACKEND_FALLBACK_TARGET ?? "develop",
    maxAttempts: Number(process.env.PREVIEW_BACKEND_DEPLOYMENT_MAX_ATTEMPTS ?? DEFAULT_MAX_ATTEMPTS),
    intervalMs: Number(process.env.PREVIEW_BACKEND_DEPLOYMENT_RETRY_INTERVAL_MS ?? DEFAULT_INTERVAL_MS),
    projectId: process.env.VERCEL_BACKEND_PROJECT_ID,
    teamId: process.env.VERCEL_ORG_ID,
    token: process.env.VERCEL_TOKEN,
  });

  console.log(backendOrigin);
}
