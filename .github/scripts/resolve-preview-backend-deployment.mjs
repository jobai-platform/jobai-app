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
      return toSafePreviewOrigin(readyDeployment.url);
    }

    if (failedDeployment) {
      throw new Error("Backend Preview deployment failed.");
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
        console.warn("Configured fallback Preview deployment selected.");
        return toSafePreviewOrigin(readyFallback.url);
      }
    }

    console.error(`Backend Preview deployment not ready (${attempt}/${maxAttempts}).`);

    if (attempt < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }

  throw new Error(
    "No READY backend Preview deployment found. Frontend Preview deployment is blocked.",
  );
}

function toSafePreviewOrigin(deploymentUrl) {
  try {
    const candidate = deploymentUrl.startsWith("http")
      ? deploymentUrl
      : `https://${deploymentUrl}`;
    const url = new URL(candidate);

    if (url.username || url.password || url.search || url.hash) {
      throw new Error("sensitive deployment URL");
    }

    return url.origin;
  } catch {
    throw new Error("Invalid Preview deployment URL.");
  }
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
    throw new Error(`Failed to list backend deployments: ${response.status}`);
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
