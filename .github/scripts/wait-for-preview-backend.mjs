const backendUrl = process.env.PREVIEW_BACKEND_URL;
const maxAttempts = Number(process.env.PREVIEW_BACKEND_MAX_ATTEMPTS ?? 30);
const intervalMs = Number(process.env.PREVIEW_BACKEND_RETRY_INTERVAL_MS ?? 10_000);
const requestTimeoutMs = Number(process.env.PREVIEW_BACKEND_REQUEST_TIMEOUT_MS ?? 5_000);

if (!backendUrl) {
  throw new Error("Missing PREVIEW_BACKEND_URL.");
}

const healthUrl = new URL("/health", backendUrl).toString();
let lastError = "not checked";

for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
  try {
    const response = await fetch(healthUrl, {
      signal: AbortSignal.timeout(requestTimeoutMs),
    });

    if (response.ok) {
      console.log(`Preview backend ready: ${healthUrl}`);
      process.exit(0);
    }

    lastError = `${response.status} ${response.statusText}`;
  } catch (error) {
    lastError = error instanceof Error ? error.message : String(error);
  }

  console.log(
    `Preview backend not ready (${attempt}/${maxAttempts}): ${healthUrl} — ${lastError}`,
  );

  if (attempt < maxAttempts) {
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
}

throw new Error(
  `Preview backend failed readiness check: ${healthUrl}. Last error: ${lastError}. Frontend preview deployment is intentionally blocked to avoid calling staging or production by accident.`,
);
