const DEFAULT_MAX_ATTEMPTS = 30;
const DEFAULT_INTERVAL_MS = 10_000;
const DEFAULT_REQUEST_TIMEOUT_MS = 5_000;

export async function waitForPreviewBackend({
  backendUrl,
  bypassSecret,
  fetchImpl = fetch,
  intervalMs = DEFAULT_INTERVAL_MS,
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
  requestTimeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
} = {}) {
  if (!backendUrl) {
    throw new Error("Missing PREVIEW_BACKEND_URL.");
  }

  if (!bypassSecret) {
    throw new Error(
      "Missing VERCEL_AUTOMATION_BYPASS_SECRET required to access the protected backend deployment.",
    );
  }

  const healthUrl = new URL("/health", backendUrl).toString();
  let lastError = "not checked";

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await fetchImpl(healthUrl, {
        headers: {
          "x-vercel-protection-bypass": bypassSecret,
        },
        signal: AbortSignal.timeout(requestTimeoutMs),
      });

      if (response.ok) {
        console.log(`Preview backend ready: ${healthUrl}`);
        return healthUrl;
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
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await waitForPreviewBackend({
    backendUrl: process.env.PREVIEW_BACKEND_URL,
    bypassSecret: process.env.VERCEL_AUTOMATION_BYPASS_SECRET,
    intervalMs: Number(process.env.PREVIEW_BACKEND_RETRY_INTERVAL_MS ?? DEFAULT_INTERVAL_MS),
    maxAttempts: Number(process.env.PREVIEW_BACKEND_MAX_ATTEMPTS ?? DEFAULT_MAX_ATTEMPTS),
    requestTimeoutMs: Number(
      process.env.PREVIEW_BACKEND_REQUEST_TIMEOUT_MS ?? DEFAULT_REQUEST_TIMEOUT_MS,
    ),
  });
}
