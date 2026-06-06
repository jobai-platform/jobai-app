const backendOrigin = process.env.PREVIEW_BACKEND_ORIGIN;
const apiBaseUrl = process.env.PREVIEW_API_BASE_URL;
const frontendPreviewUrl = process.env.FRONTEND_PREVIEW_URL;
const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;

if (!backendOrigin || !apiBaseUrl || !frontendPreviewUrl || !bypassSecret) {
  throw new Error(
    "Missing PREVIEW_BACKEND_ORIGIN, PREVIEW_API_BASE_URL, FRONTEND_PREVIEW_URL or VERCEL_AUTOMATION_BYPASS_SECRET.",
  );
}

const frontendOrigin = new URL(frontendPreviewUrl).origin;
const healthUrl = new URL("/health", backendOrigin).toString();
const usersMeUrl = new URL("users/me", `${apiBaseUrl.replace(/\/+$/g, "")}/`).toString();

await verifyHealth(healthUrl, bypassSecret);
await verifyApiCors({ bypassSecret, frontendOrigin, usersMeUrl });

console.log(`Verified preview backend health: ${healthUrl}`);
console.log(`Verified preview CORS origin: ${frontendOrigin}`);
console.log(`Verified preview API route: ${usersMeUrl}`);

async function verifyHealth(url, protectionBypass) {
  const response = await fetch(url, {
    headers: {
      "x-vercel-protection-bypass": protectionBypass,
    },
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) {
    throw new Error(`Backend health failed: ${response.status} ${response.statusText}`);
  }
}

async function verifyApiCors({ bypassSecret: protectionBypass, frontendOrigin, usersMeUrl }) {
  const response = await fetch(usersMeUrl, {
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
    throw new Error(`CORS preflight failed: ${response.status} ${response.statusText}`);
  }

  const allowOrigin = response.headers.get("access-control-allow-origin");
  const allowCredentials = response.headers.get("access-control-allow-credentials");

  if (allowOrigin !== frontendOrigin) {
    throw new Error(
      `CORS origin mismatch. Expected ${frontendOrigin}, received ${allowOrigin ?? "<missing>"}.`,
    );
  }

  if (allowCredentials !== "true") {
    throw new Error(
      `CORS credentials mismatch. Expected true, received ${allowCredentials ?? "<missing>"}.`,
    );
  }
}
