const DEFAULT_MAX_ATTEMPTS = 30;
const DEFAULT_INTERVAL_MS = 10_000;

export async function resolveReadyBackendDeploymentOrigin({
  backendDeploymentId,
  branchName,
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

  if (backendDeploymentId) {
    const deployment = await getDeploymentById({
      deploymentId: backendDeploymentId,
      fetchImpl,
      teamId,
      token,
    });

    return validateApprovedDeployment({ deployment, branchName, projectId });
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
    const readyDeployments = deployments.filter((deployment) => deployment.state === "READY");
    const failedDeployment = deployments.find((deployment) => deployment.state === "ERROR");

    if (readyDeployments.length > 1) {
      throw new Error(
        "Multiple READY backend Preview deployments found. An explicit deployment ID is required.",
      );
    }

    if (readyDeployments.length === 1) {
      return validateApprovedDeployment({
        deployment: readyDeployments[0],
        branchName,
        projectId,
      });
    }

    if (failedDeployment) {
      throw new Error("Backend Preview deployment failed.");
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

async function getDeploymentById({ deploymentId, fetchImpl, teamId, token }) {
  if (!/^dpl_[A-Za-z0-9]+$/.test(deploymentId)) {
    throw new Error("Invalid approved backend Preview deployment ID.");
  }

  const url = new URL(
    `https://api.vercel.com/v13/deployments/${encodeURIComponent(deploymentId)}`,
  );
  url.searchParams.set("teamId", teamId);

  const response = await fetchImpl(url, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`Failed to retrieve approved backend Preview deployment: ${response.status}`);
  }

  return response.json();
}

function validateApprovedDeployment({ deployment, branchName, projectId }) {
  if (deployment.state !== "READY") {
    throw new Error("Approved backend Preview deployment is not READY.");
  }

  if (deployment.production === true || deployment.target === "production") {
    throw new Error("Approved backend deployment is not a Preview deployment.");
  }

  if (deployment.projectId && deployment.projectId !== projectId) {
    throw new Error("Approved backend Preview deployment belongs to another project.");
  }

  const deploymentBranch = deployment.meta?.githubCommitRef ?? deployment.gitSource?.ref;
  if (deploymentBranch && deploymentBranch !== branchName) {
    throw new Error("Approved backend Preview deployment branch mismatch.");
  }

  if (!deployment.url) {
    throw new Error("Approved backend Preview deployment has no URL.");
  }

  return toSafePreviewOrigin(deployment.url);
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
    headers: { Authorization: `Bearer ${token}` },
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
    backendDeploymentId: process.env.PREVIEW_BACKEND_DEPLOYMENT_ID,
    branchName: process.env.PREVIEW_BACKEND_BRANCH ?? process.env.GITHUB_REF_NAME,
    maxAttempts: Number(process.env.PREVIEW_BACKEND_DEPLOYMENT_MAX_ATTEMPTS ?? DEFAULT_MAX_ATTEMPTS),
    intervalMs: Number(process.env.PREVIEW_BACKEND_DEPLOYMENT_RETRY_INTERVAL_MS ?? DEFAULT_INTERVAL_MS),
    projectId: process.env.VERCEL_BACKEND_PROJECT_ID,
    teamId: process.env.VERCEL_ORG_ID,
    token: process.env.VERCEL_TOKEN,
  });

  console.log(backendOrigin);
}
