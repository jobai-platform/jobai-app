# Vercel project settings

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
