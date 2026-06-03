const requiredEnv = ["VERCEL_TOKEN", "VERCEL_ORG_ID", "VERCEL_PROJECT_ID"];
const missingEnv = requiredEnv.filter((key) => !process.env[key]);

if (missingEnv.length > 0) {
  throw new Error(`Missing required Vercel env vars: ${missingEnv.join(", ")}`);
}

const projectId = process.env.VERCEL_PROJECT_ID;
const teamId = process.env.VERCEL_ORG_ID;
const projectUrl = `https://api.vercel.com/v9/projects/${projectId}?teamId=${teamId}`;

await patchProject("runtime", {
  nodeVersion: "22.x",
});

await patchProject(
  "enhanced build machine",
  {
    resourceConfig: {
      buildMachineType: "enhanced",
    },
  },
  { optional: true },
);

await patchProject(
  "on-demand concurrent builds",
  {
    resourceConfig: {
      buildQueue: {
        configuration: "SKIP_NAMESPACE_QUEUE",
      },
      elasticConcurrencyEnabled: true,
    },
  },
  { optional: true },
);

console.log("Vercel project settings sync completed.");

async function patchProject(label, body, options = {}) {
  const response = await fetch(projectUrl, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${process.env.VERCEL_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (response.ok) {
    console.log(`Synced Vercel setting: ${label}.`);
    return;
  }

  const responseBody = await response.text();
  const message = `Failed to sync Vercel setting "${label}": ${response.status} ${responseBody}`;
  if (options.optional) {
    console.warn(message);
    return;
  }

  throw new Error(message);
}
