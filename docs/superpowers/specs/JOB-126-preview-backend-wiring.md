# JOB-126 — Preview Backend Wiring Spec

## Goal

Each feature frontend Vercel preview must call the matching backend Vercel preview backed by the branch Neon database, not shared staging or production.

## Current Constraint

`api.sovrum.dev` / `preview-api.sovrum.dev` is not purchased yet. The frontend workflow therefore uses the existing backend Vercel project `jobai-api` and discovers the READY deployment for the matching branch through the Vercel API.

## Coordination Model

Chosen model: branch-specific backend deployment discovery in the frontend Vercel preview workflow.

- Frontend feature workflow asks Vercel for READY deployments in backend project `jobai-api` for `GITHUB_REF_NAME`.
- The backend project ID defaults to `prj_Jgdt0vJdXI8Tk2kka5JMbxvXqKgK` and can be overridden with GitHub variable `VERCEL_BACKEND_PROJECT_ID`.
- Optional override `PREVIEW_BACKEND_BRANCH` can target a different backend branch during manual/debug runs, but normal feature previews should use the same branch name.
- The workflow waits for `GET /health` on the discovered backend deployment origin before deploying the frontend preview.
- Protected backend deployments are accessed with Vercel's automation bypass header.
- The frontend deploy receives `NEXT_PUBLIC_API_BASE_URL=<backend-vercel-deployment>/api/v1` as explicit Vercel build-time and runtime env vars.
- After frontend deploy, CI verifies CORS with the actual Vercel preview URL against `/api/v1/users/me` preflight.
- The CI summary prints the branch, backend origin, frontend API base URL, health URL and frontend preview URL.
- On PR merge into `develop`, the cleanup workflow deletes frontend preview deployments and backend `jobai-api` preview deployments for the feature branch.

## Safety Behavior

- If no backend deployment exists for the feature branch, the workflow may use the protected `develop` deployment and reports the fallback as a warning.
- If a feature backend deployment exists but fails, frontend preview deploy fails instead of falling back.
- If backend `/health` is not ready within the retry budget, frontend preview deploy fails.
- If CORS does not allow the actual frontend preview origin with credentials, CI fails after deploy.
- There is no fallback to production or shared staging in feature preview CI.
- `NEXT_PUBLIC_API_BASE_URL` remains visible in the GitHub Actions summary for auditability.

## Verification

- CI check job runs `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` before deploy.
- Pull-request CI also runs a Chromium Playwright smoke suite through `pnpm test:e2e:chromium`.
- Deploy job resolves the backend preview deployment URL through Vercel API.
- Deploy job waits on preview backend `/health`.
- Vercel preview deploy receives `NEXT_PUBLIC_API_BASE_URL` using `--build-env` and `--env`.
- CI verifies `OPTIONS /api/v1/users/me` accepts the generated Vercel preview origin and credentials.
- Manual preview QA should verify browser calls to `/api/v1/...` target the discovered `jobai-api-*.vercel.app` backend deployment.

## Vercel Requirements

- GitHub secret `VERCEL_TOKEN` must be able to read deployments for both frontend and backend projects.
- GitHub secret `VERCEL_ORG_ID` must match backend `.vercel/project.json` org `team_tIMQ00Eyf9XsHbE9a9LPyaVv`.
- GitHub variable `VERCEL_BACKEND_PROJECT_ID` is recommended and should be `prj_Jgdt0vJdXI8Tk2kka5JMbxvXqKgK`.
- GitHub secret `VERCEL_AUTOMATION_BYPASS_SECRET` must match the Protection Bypass for Automation secret configured on the backend Vercel project.
- Backend preview deployment must exist for the same branch before frontend deploy reaches the resolve step.
- Cleanup workflow uses the same backend project ID to remove branch preview deployments after merge.

## Stability Gates

- `Frontend CI` on PRs and protected branches: lint, typecheck, Vitest, Next build, Chromium E2E.
- `Vercel Feature Preview`: lint, typecheck, Vitest, Next build, backend preview resolution, backend health, frontend deploy, CORS gate.
- `Vercel Develop`: lint, typecheck, Vitest, Next build, deploy to develop target.
- `Vercel Production`: lint, typecheck, Vitest, Next build, deploy to production target.
- `Vercel Preview Cleanup`: deletes frontend and backend preview deployments for merged feature branches.

## Constraints

- Backend CORS is currently exact allowlist only; `env.vercel.preview` still points to `https://jobai-app.vercel.app`, so preview CORS will fail until backend env/workflow allows the actual frontend preview origin.
- OAuth callback/cookie policy remains governed by JOB-127 security decisions.
- Neon/database branch cleanup remains JOB-128; this PR only deletes Vercel preview deployments.
- Once `api.sovrum.dev` is purchased, this can be simplified to a custom-domain branch alias contract.
