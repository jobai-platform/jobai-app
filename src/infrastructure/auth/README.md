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
The helper allows only internal candidate paths using the `^/(overview|profile|search-agent)(/|$)`
whitelist and falls back to `/overview` for empty, malformed, or external values.

## Multi-tab auth sync

`BroadcastChannel("auth")` propagates logout events between tabs.

- The logout use case emits `{ type: "logout" }` only after backend logout succeeds.
- The browser listener clears the local session and OAuth state, then redirects to `/login`.
- If `BroadcastChannel` is unavailable, the sync layer is a silent no-op.

The message shape itself is defined in `src/domain/auth/auth-sync.ts` so the application
layer stays free of browser APIs.
