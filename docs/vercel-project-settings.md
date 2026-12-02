# Vercel project settings

- Owner: Atlas
- Status: Active
- Source of truth: `.github/workflows/` and the Vercel project settings API
- Scope: Frontend CI, Vercel previews, develop and production deployments
- Linear ticket: JOB-70

The Vercel deployment workflows sync project-level recommendations before each Vercel
deployment through `.github/scripts/sync-vercel-project-settings.mjs`.

Configured settings:

- `nodeVersion: "22.x"` keeps Vercel runtime aligned with the project runtime setting.
- `resourceConfig.elasticConcurrencyEnabled: true` enables on-demand concurrent builds.
- `resourceConfig.buildQueue.configuration: "SKIP_NAMESPACE_QUEUE"` allows branch builds to
  bypass the namespace queue when Vercel supports it.
- `resourceConfig.buildMachineType: "enhanced"` opts the project into the larger build
  machine recommendation.

Vercel plan-limited recommendations are applied as best-effort optional settings. If the
current plan does not support one of them, the workflow logs the Vercel API response and
continues the deployment.

The app also sets the `__vdpl` deployment cookie in `src/middleware.ts` for authenticated
and auth-related routes. This supports Vercel Skew Protection by pinning long-lived user
sessions to the deployment that served their page.

## Required GitHub configuration

The workflows expect these GitHub Actions secrets. The values are intentionally not stored
in the repository:

- `VERCEL_TOKEN`: Vercel API token used by the CLI and deployment API calls.
- `VERCEL_ORG_ID`: Vercel team or organization identifier.
- `VERCEL_PROJECT_ID`: frontend Vercel project identifier.
- `VERCEL_AUTOMATION_BYPASS_SECRET`: bypass token for protected preview health and CORS checks.

The following repository or environment variable is optional:

- `VERCEL_BACKEND_PROJECT_ID`: backend Vercel project identifier; the preview cleanup and
  resolver scripts use the documented fallback when it is not configured.

The frontend preview workflow injects `NEXT_PUBLIC_API_BASE_URL` at deploy time from the
matching backend preview deployment. No API URL, token, or bypass secret should be committed
to `.env` files or workflow YAML.
