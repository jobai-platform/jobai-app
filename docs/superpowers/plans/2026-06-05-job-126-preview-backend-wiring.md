# JOB-126 Preview Backend Wiring Plan

> Ticket Linear: `JOB-126` — Wire Vercel frontend previews to matching backend preview URL.

## Task 1: CI Coordination Model

- [x] Choose branch-specific backend deployment discovery through Vercel API.
- [x] Document no-production-fallback behavior.
- [x] Document current no-custom-domain constraint.

## Task 2: Backend Preview Discovery

- [x] Add backend deployment resolver script.
- [x] Query backend Vercel project `jobai-api` for READY deployment on matching branch.
- [x] Support `VERCEL_BACKEND_PROJECT_ID` override and `PREVIEW_BACKEND_BRANCH` debug override.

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
- [x] YAML parse smoke for `.github/workflows/vercel-preview.yml` and `.github/workflows/vercel-preview-cleanup.yml`.
- [x] `pnpm test .github/scripts/resolve-preview-backend-deployment.test.mjs`.
- [x] `pnpm lint`.
- [x] `pnpm typecheck`.
- [x] `pnpm test` — 100 passed.
- [x] `pnpm build`.
- [x] Vercel CLI help confirms `--build-env`, `--env`, and `--meta` deploy flags.

## Task 7: Production-Ready CI Gates

- [x] Add Next build to `Frontend CI`.
- [x] Add Next build to Vercel preview/develop/production pre-deploy checks.
- [x] Add Chromium Playwright smoke job to `Frontend CI`.
- [x] Add `pnpm test:e2e:chromium` script for a stable PR smoke gate.

## Task 8: Post-Merge Cleanup

- [x] Keep existing frontend preview deletion on PR merge into `develop`.
- [x] Add backend `jobai-api` preview deployment deletion for the same feature branch.
- [x] Keep Neon/database cleanup out of scope for JOB-128.

## CI Preview Contract

- Backend origin: discovered READY `jobai-api-*.vercel.app` deployment for matching branch.
- Frontend API base: `<backend-origin>/api/v1`.
- Health gate: `GET /health` before deploy.
- CORS gate: `OPTIONS /api/v1/users/me` with the actual Vercel preview origin after deploy.
- Vercel cleanup: delete frontend and backend preview deployments for the branch once PR is merged into `develop`.
- Fallback: no production/staging fallback; CI fails if preview backend or CORS is not ready.
