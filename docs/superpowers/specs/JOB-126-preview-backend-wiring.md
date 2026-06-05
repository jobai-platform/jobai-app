# JOB-126 — Preview Backend Wiring Spec

## Goal

Each feature frontend Vercel preview must call the matching backend preview URL backed by the branch Neon database, not shared staging or production.

## Coordination Model

Chosen model: branch-specific CI injection in the frontend Vercel preview workflow.

- Frontend feature workflow computes a DNS-safe branch slug from `GITHUB_REF_NAME`.
- Backend preview origin resolves to `https://<branch-slug>.preview-api.sovrum.dev`.
- The workflow waits for `GET /health` on that backend origin before deploying the frontend preview.
- The frontend deploy receives `NEXT_PUBLIC_API_BASE_URL=https://<branch-slug>.preview-api.sovrum.dev/api/v1` as explicit Vercel build-time and runtime env vars, because frontend adapters call version-relative paths such as `/auth/login` and `/users/me`.
- After frontend deploy, CI verifies CORS with the actual Vercel preview URL against `/api/v1/users/me` preflight.
- The CI summary prints the branch, backend origin, frontend API base URL, health URL and frontend preview URL.

## Slug Contract

Branch names are converted into DNS-safe labels:

1. Lowercase.
2. Strip accents.
3. Replace any non `[a-z0-9]` run with `-`.
4. Trim leading/trailing `-`.
5. Cap at 63 chars; long labels receive an 8-char SHA-256 suffix.

Example:

`feature/job-126-08-frontendplatform-wire-vercel-previews-to-matching-backend`
→ `feature-job-126-08-frontendplatform-wire-vercel-previe-6a0b2ce0`.

## Safety Behavior

- If backend `/health` is not ready within the retry budget, frontend preview deploy fails.
- If CORS does not allow the actual frontend preview origin with credentials, CI fails after deploy.
- There is no fallback to production or shared staging in feature preview CI.
- `NEXT_PUBLIC_API_BASE_URL` remains visible in the GitHub Actions summary for auditability.

## Verification

- CI check job still runs `pnpm lint`, `pnpm typecheck`, `pnpm test` before deploy.
- Deploy job waits on preview backend `/health`.
- Vercel preview deploy receives `NEXT_PUBLIC_API_BASE_URL` using `--build-env` and `--env`.
- CI verifies `OPTIONS /api/v1/users/me` accepts the generated Vercel preview origin and credentials.
- Manual preview QA should verify browser calls to `/api/v1/...` target the matching `preview-api.sovrum.dev` host.

## Constraints

- Backend DNS and CORS policy must use the same branch slug contract.
- OAuth callback/cookie policy remains governed by JOB-127 security decisions.
- Preview cleanup of backend/Neon remains JOB-128.
