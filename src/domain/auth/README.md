# Auth domain contract

The auth domain defines pure TypeScript entities and ports for the Sovrum frontend.
It must not import React, Next.js, Axios, TanStack Query, browser storage, or other
infrastructure concerns.

## Entities

- `Credentials` / `LoginCredentials`: email and password submitted for login.
- `RegisterPayload`: candidate registration input in frontend-facing camelCase.
- `RegisterCandidateInput`: backend-facing candidate registration input used by the
  current repository port.
- `AuthTokens`: access token plus refresh token, with optional `tokenType` metadata.
- `AuthUser`: authenticated user identity and role.
- `AuthSession`: persisted authenticated session, composed of `AuthTokens` and `AuthUser`.

## Ports

- `AuthRepository` describes authentication operations implemented by infrastructure.
- `SessionStore` describes session and OAuth state persistence without naming the storage
  mechanism.
- `AuthSyncPublisher` describes multi-tab auth events emitted by application use cases.

Application use cases depend on these ports. Infrastructure adapters translate HTTP DTOs,
browser storage, cookies, and backend-specific payload shapes into these domain contracts.

## Domain errors

- `UnauthorizedError`: invalid credentials or unauthorized auth operation.
- `ConflictError`: duplicate account or conflicting auth payload.
- `SessionExpiredError`: refresh/session recovery failed.
- `CsrfError`: invalid OAuth state.
