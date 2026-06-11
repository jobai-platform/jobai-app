# Auth Frontend-Backend Integration

## Context

Forge has delivered the FastAPI authentication routes. The frontend already has
an `AuthRepository` port, a fake repository, an HTTP adapter, application use
cases, and authentication screens. This work validates and completes the real
HTTP integration before JOB-112 can be closed.

This specification is based on the OpenAPI document served by the local backend
on June 10, 2026.

## Scope

Included:

- Login and current-user hydration.
- Candidate registration.
- Refresh-cookie session renewal.
- Logout.
- Forgot-password request.
- Password reset.
- LinkedIn authorization URL and callback exchange.
- Mapping backend DTOs to frontend domain entities.
- Local and preview environment configuration.
- HTTP adapter, integration, and critical browser-flow coverage.

Excluded:

- Backend implementation changes.
- Account administration endpoints.
- LinkedIn account linking UI.
- Candidate profile, search agents, billing, and AI analysis.

## Backend Contract

The frontend base URL must include `/api/v1`.

| Capability | Method and path | Request | Success |
| --- | --- | --- | --- |
| Register | `POST /auth/register` | `{ email, password, first_name, last_name }` | `201 RegisterResponse` |
| Login | `POST /auth/token` | form-urlencoded `username`, `password` | `200 AccessTokenResponse` |
| Refresh | `POST /auth/refresh` | httpOnly refresh cookie | `200 AccessTokenResponse` |
| Logout | `POST /auth/logout` | httpOnly refresh cookie | `204` |
| Current user | `GET /users/me` | bearer access token | `200 UserRead` |
| Forgot password | `POST /auth/password/forgot` | `{ email }` | `204` |
| Reset password | `POST /auth/password/reset` | `{ token, new_password }` | `204` |
| LinkedIn URL | `GET /auth/linkedin?redirect_uri=...` | query parameter | `200 LinkedInAuthUrlResponse` |
| LinkedIn callback | `POST /auth/linkedin/callback` | `{ code, redirect_uri, state }` | `200 LinkedInCallbackResponse` |

## Required Frontend Mappings

### Reset Password

The domain input remains:

```typescript
type ResetPasswordInput = {
  token: string;
  password: string;
};
```

The HTTP adapter must translate it to:

```json
{
  "token": "single-use-token",
  "new_password": "SecurePass123!"
}
```

It must not send the current `{ token, password }` payload.

### UserRead

The backend returns `first_name`, `last_name`, `username`, `role`, and account
metadata. It does not return the frontend `AuthUser.name` or `plan` shape.

The adapter must:

- Build `name` from non-empty `first_name` and `last_name`.
- Fall back to `username`, then email when no display name is available.
- Normalize supported backend roles to the frontend `UserRole`.
- Avoid inventing a subscription plan when the auth response does not provide one.
- Keep backend snake_case fields inside infrastructure DTOs.

### Refresh Cookie

- All auth requests use `withCredentials: true`.
- The refresh token remains an httpOnly cookie and is never read by frontend code.
- The frontend session marker may use an opaque placeholder, but must not claim to
  contain the real refresh token.
- A failed refresh clears local session state and redirects to
  `/login?reason=session_expired`.

## Error Behavior

- `401` login: `UnauthorizedError`.
- `401` refresh: `SessionExpiredError`.
- `409` registration: `ConflictError`.
- `400` invalid or consumed reset token: `InvalidTokenError` when returned by the backend.
- `422`: validation error without leaking password-policy internals.
- `429`: preserve a rate-limit failure while forgot-password UI remains
  anti-enumeration safe.
- Network and `5xx` failures remain operational failures, not invalid-token errors.

The exact password-reset status mapping must be verified against Forge tests or
runtime responses because the current OpenAPI only declares `204` and `422`.

## Acceptance Criteria

- Given a running backend and configured frontend, login creates a hydrated
  frontend session from `/auth/token` and `/users/me`.
- Registration maps `RegisterResponse.user` to `AuthUser` without relying on
  nonexistent `name` or `plan` fields.
- Refresh and logout send cookies cross-origin in local and preview environments.
- Forgot-password always displays the generic anti-enumeration confirmation.
- Reset-password sends `new_password`, succeeds with a valid single-use token,
  and redirects to the login success reason.
- Invalid, expired, and consumed reset tokens show the safe retry path.
- LinkedIn uses the backend authorization URL contract and validates OAuth state.
- Components do not import Axios or call backend routes directly.
- Unit, adapter, integration, and critical Playwright tests pass against the real
  contract.

## Known Findings

- The current frontend reset adapter sends `password`; Forge expects
  `new_password`.
- The current HTTP adapter types backend `UserRead` directly as `AuthUser`, but
  their shapes differ.
- On June 10, 2026, the Docker API was healthy, while forgot/reset requests
  returned `500` with `ModuleNotFoundError: No module named 'psycopg2'`.
- The Docker runtime passes a `postgresql://` URL to SQLAlchemy
  `create_async_engine()`. Forge must provide an async-compatible database URL
  and driver, such as its established `postgresql+asyncpg://` configuration,
  before database-backed Auth validation can run.
- The MCP profile, jobs, and vector containers also restart repeatedly for the
  same database-driver configuration.
- JOB-112 must remain open until this integration ticket is complete.
