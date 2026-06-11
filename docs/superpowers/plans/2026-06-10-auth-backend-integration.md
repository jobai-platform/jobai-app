# Plan - Auth Frontend-Backend Integration

## Goal

Connect and verify the complete Sovrum frontend authentication workflow against
the Forge FastAPI implementation. This work blocks closure of JOB-112.

## Preconditions

- Backend starts on `127.0.0.1:5001`.
- `GET /health` returns `200`.
- Backend database dependencies and migrations are available.
- Password email delivery can be inspected through the configured development
  transport or a documented test token mechanism.
- Frontend uses:

```text
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:5001/api/v1
NEXT_PUBLIC_AUTH_REPOSITORY=http
```

## TDD Plan

1. Add failing adapter tests for `ResetPasswordRequest.new_password`.
2. Add DTO mapping tests from `UserRead` to `AuthUser`, including missing names.
3. Add response/error mapping tests for reset token, validation, rate limit,
   network, and `5xx` failures.
4. Add composition-root coverage proving HTTP selection when the API URL is set.
5. Add integration coverage for cookie refresh and logout behavior.
6. Add Playwright coverage for login, registration, forgot-password, reset, and
   session expiration against a real backend test environment.

## Implementation Plan

1. Define infrastructure-only DTOs mirroring Forge OpenAPI schemas.
2. Add explicit DTO-to-domain mapping functions.
3. Translate `ResetPasswordInput.password` to backend `new_password`.
4. Confirm the backend status codes for invalid, expired, and consumed tokens,
   then align `toPasswordResetError`.
5. Confirm forgot-password rate-limit behavior without weakening
   anti-enumeration.
6. Verify `withCredentials`, CORS origins, secure-cookie attributes, and local
   HTTP behavior.
7. Align LinkedIn authorization startup with
   `GET /auth/linkedin?redirect_uri=...` if the frontend currently constructs the
   provider URL independently.
8. Add a checked-in environment example and auth integration runbook.
9. Exercise all critical flows against local backend and matching Vercel previews.
10. Run `pnpm check`, focused Playwright tests, and contract smoke tests.

## Backend Coordination

Before browser verification, Forge must resolve the local runtime failure:

```text
ModuleNotFoundError: No module named 'psycopg2'
```

The Docker environment currently passes a `postgresql://` URL to
`create_async_engine()`. The backend must use its async SQLAlchemy dialect and
driver configuration consistently for the API and MCP services.

The frontend ticket does not modify `backend-api`; it records this as an
environment prerequisite and coordinates with Forge if a backend follow-up is
required.

## Files Expected To Change

- `src/infrastructure/auth/http-auth-repository.ts`
- `src/infrastructure/auth/http-auth-repository.test.ts`
- `src/shared/api/composition-root.ts`
- `src/shared/config/env.ts`
- Auth integration and Playwright test files.
- Environment example and auth integration documentation.

## Verification

```bash
curl -i http://127.0.0.1:5001/health
pnpm test src/application/auth src/infrastructure/auth
pnpm typecheck
pnpm lint
pnpm e2e
```

Manual evidence:

- Successful login and `/users/me` hydration.
- Refresh cookie renews an expired access token.
- Logout expires the refresh cookie.
- Generic forgot-password confirmation for known and unknown emails.
- Valid reset link changes the password once.
- Reusing the same reset token is rejected.
- Preview frontend communicates with its configured backend origin.

## Exit Criteria

- All acceptance criteria in the specification are met.
- No fake repository is selected in the target test environment.
- Local or preview end-to-end evidence is attached to the Linear ticket.
- The integration ticket is Done.
- JOB-112 is unblocked and may then be closed.
