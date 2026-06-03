const requiredEnv = ["VERCEL_TOKEN", "VERCEL_ORG_ID", "VERCEL_PROJECT_ID"];
const missingEnv = requiredEnv.filter((key) => !process.env[key]);

if (missingEnv.length > 0) {
  throw new Error(`Missing required Vercel env vars: ${missingEnv.join(", ")}`);
}

const projectId = process.env.VERCEL_PROJECT_ID;
const teamId = process.env.VERCEL_ORG_ID;
const response = await fetch(
  `https://api.vercel.com/v9/projects/${projectId}?teamId=${teamId}`,
  {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${process.env.VERCEL_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      nodeVersion: "22.x",
      resourceConfig: {
        buildMachineType: "enhanced",
        buildQueue: {
          configuration: "SKIP_NAMESPACE_QUEUE",
        },
        elasticConcurrencyEnabled: true,
      },
    }),
  },
);

if (!response.ok) {
  const body = await response.text();
  throw new Error(`Failed to sync Vercel project settings: ${response.status} ${body}`);
}

console.log("Vercel project settings synced.");
