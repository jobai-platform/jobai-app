# Auth browser infrastructure

## BrowserSessionStore

`BrowserSessionStore` keeps the access token in module memory only. It does not persist
the access token in `sessionStorage`, which limits token exposure after reloads or storage
inspection.

The store still persists non-access-token session data needed by the current auth flow,
including the refresh token and user snapshot. After a browser reload, the access token is
empty until the application refreshes the session through the auth use cases.

OAuth state is stored in `sessionStorage` under `sovrum.auth.oauthState`. The legacy `state`
key remains readable so older LinkedIn login flows can complete safely.

## Safe next redirects

Post-auth redirects must use `safeNextRedirect()` from `src/shared/safe-next-redirect.ts`.
The helper allows only internal `/app` paths using the `^/app(/|$)` whitelist and falls
back to `/app` for empty, malformed, or external values.
