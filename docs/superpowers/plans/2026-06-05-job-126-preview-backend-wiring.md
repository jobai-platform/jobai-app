# JOB-126 Preview Backend Wiring Plan

> Ticket Linear: `JOB-126` — Wire Vercel frontend previews to matching backend preview URL.

## Task 1: CI Coordination Model

- [x] Choose branch-specific CI env injection.
- [x] Document no-production-fallback behavior.

## Task 2: URL Resolution

- [x] Add branch slug resolver script.
- [x] Support configurable `PREVIEW_API_BASE_DOMAIN` with default `preview-api.sovrum.dev`.
- [x] Keep slug DNS-safe and deterministic.

## Task 3: Backend Readiness

- [x] Add backend `/health` readiness wait script.
- [x] Fail frontend deploy if backend preview is unavailable.

## Task 4: Vercel Preview Wiring

- [x] Compute backend origin and API base URL in `.github/workflows/vercel-preview.yml`.
- [x] Inject `NEXT_PUBLIC_API_BASE_URL` into Vercel preview deploy.
- [x] Print backend and frontend preview URLs in CI summary.

## Task 5: CORS Verification

- [x] Verify backend `/health` before frontend deploy.
- [x] Verify `OPTIONS /api/v1/users/me` with actual frontend preview origin after deploy.
- [x] Fail CI instead of falling back to production or shared staging.

## Task 6: Validation

- [x] `node --check` preview scripts.
- [x] YAML parse smoke for `.github/workflows/vercel-preview.yml`.
- [x] `pnpm test .github/scripts/preview-backend-url.test.mjs` — 5 passed.
- [x] `pnpm lint`.
- [x] `pnpm typecheck`.
- [x] `pnpm test` — 103 passed.
- [x] `pnpm build` — Next production build passed.
- [x] Vercel CLI help confirms `--build-env`, `--env`, and `--meta` deploy flags.

## CI Preview Contract

- Backend origin: `https://<branch-slug>.preview-api.sovrum.dev`.
- Frontend API base: `https://<branch-slug>.preview-api.sovrum.dev/api/v1`.
- Health gate: `GET /health` before deploy.
- CORS gate: `OPTIONS /api/v1/users/me` with the actual Vercel preview origin after deploy.
- Fallback: no production/staging fallback; CI fails if preview backend or CORS is not ready.
