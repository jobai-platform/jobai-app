export async function verifyPreviewCors({
  apiBaseUrl,
  backendOrigin,
  bypassSecret,
  fetchImpl = fetch,
  frontendPreviewUrl,
} = {}) {
  if (!backendOrigin || !apiBaseUrl || !frontendPreviewUrl || !bypassSecret) {
    throw new Error("Missing Preview verification configuration.");
  }

  const frontendUrl = parseSafePreviewUrl(frontendPreviewUrl);
  const backendUrl = parseSafePreviewUrl(backendOrigin);
  const apiUrl = parseSafePreviewUrl(apiBaseUrl);
  const frontendOrigin = frontendUrl.origin;
  const healthUrl = new URL("/health", backendUrl).toString();
  const usersMeUrl = new URL("users/me", `${apiUrl.toString().replace(/\/+$/g, "")}/`).toString();

  await verifyHealth(healthUrl, bypassSecret, fetchImpl);
  await verifyApiCors({ bypassSecret, fetchImpl, frontendOrigin, usersMeUrl });

  console.log("Verified Preview backend health.");
  console.log("Verified Preview CORS origin.");
  console.log("Verified Preview API route.");
}

const SENSITIVE_QUERY_KEY =
  /token|secret|signature|^sig$|auth|api[_-]?key|^key$|credential/i;

function parseSafePreviewUrl(value) {
  let url;

  try {
    url = new URL(value);
  } catch {
    throw new Error("Invalid Preview URL.");
  }

  if (
    !["http:", "https:"].includes(url.protocol) ||
    !url.hostname ||
    !url.pathname ||
    url.username ||
    url.password ||
    url.hash ||
    [...url.searchParams.keys()].some((key) => {
      let decodedKey = key;

      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          const nextKey = decodeURIComponent(decodedKey);
          if (nextKey === decodedKey) break;
          decodedKey = nextKey;
        } catch {
          break;
        }
      }

      return SENSITIVE_QUERY_KEY.test(decodedKey);
    })
  ) {
    throw new Error("Invalid Preview URL.");
  }

  return url;
}

async function verifyHealth(url, protectionBypass, fetchImpl) {
  const response = await fetchImpl(url, {
    headers: {
      "x-vercel-protection-bypass": protectionBypass,
    },
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) {
    throw new Error(`Backend health failed: ${response.status}`);
  }
}

async function verifyApiCors({
  bypassSecret: protectionBypass,
  fetchImpl,
  frontendOrigin,
  usersMeUrl,
}) {
  const response = await fetchImpl(usersMeUrl, {
    method: "OPTIONS",
    headers: {
      "Access-Control-Request-Headers": "authorization",
      "Access-Control-Request-Method": "GET",
      Origin: frontendOrigin,
      "x-vercel-protection-bypass": protectionBypass,
    },
    signal: AbortSignal.timeout(5_000),
  });

  if (!response.ok) {
    throw new Error(`CORS preflight failed: ${response.status}.`);
  }

  const allowOrigin = response.headers.get("access-control-allow-origin");
  const allowCredentials = response.headers.get("access-control-allow-credentials");

  if (allowOrigin !== frontendOrigin) {
    throw new Error("CORS origin mismatch.");
  }

  if (allowCredentials !== "true") {
    throw new Error("CORS credentials mismatch.");
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await verifyPreviewCors({
    apiBaseUrl: process.env.PREVIEW_API_BASE_URL,
    backendOrigin: process.env.PREVIEW_BACKEND_ORIGIN,
    bypassSecret: process.env.VERCEL_AUTOMATION_BYPASS_SECRET,
    frontendPreviewUrl: process.env.FRONTEND_PREVIEW_URL,
  });
}
