# Auth Backend Integration Runbook

## Purpose

Use this runbook to validate Sovrum authentication against the Forge FastAPI
backend. It supplements the implementation specification and does not replace
automated tests.

## Start The Backend

Start Forge on port `5001`, then verify:

```bash
curl -i http://127.0.0.1:5001/health
curl -s http://127.0.0.1:5001/openapi.json
```

The health endpoint alone is insufficient. Execute at least one database-backed
auth request before starting frontend verification.

## Configure The Frontend

Use the real HTTP repository:

```text
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:5001/api/v1
NEXT_PUBLIC_AUTH_REPOSITORY=http
```

Then start the frontend:

```bash
pnpm dev
```

The application is served at `http://127.0.0.1:3001`.

## Contract Smoke Tests

Forgot-password must return the same response for account existence:

```bash
curl -i -X POST \
  http://127.0.0.1:5001/api/v1/auth/password/forgot \
  -H "Content-Type: application/json" \
  -d '{"email":"unknown@example.invalid"}'
```

Reset-password uses `new_password`:

```bash
curl -i -X POST \
  http://127.0.0.1:5001/api/v1/auth/password/reset \
  -H "Content-Type: application/json" \
  -d '{"token":"test-token","new_password":"SecurePass123!"}'
```

Do not place real passwords, access tokens, refresh cookies, or reset tokens in
committed files or Linear comments.

## Browser Validation

1. Register a Candidate account.
2. Log out and log in using email and password.
3. Reload a protected route and confirm session boot.
4. Expire the access token and confirm single-flight refresh.
5. Request a password reset for known and unknown addresses.
6. Use the development email transport to open a real reset link.
7. Reset the password and confirm redirect to
   `/login?reason=password_reset_success`.
8. Confirm the old password fails and the new password succeeds.
9. Reuse the reset token and confirm it is rejected.
10. Verify LinkedIn authorization and callback state handling.
11. With `PLAYWRIGHT_BACKEND=1`, run the profile backend smoke test and
    confirm profile edits persist after reload.

## Troubleshooting

### Frontend Uses Fake Auth

Confirm both variables are present before starting Next.js:

```text
NEXT_PUBLIC_API_BASE_URL
NEXT_PUBLIC_AUTH_REPOSITORY=http
```

### Cookies Are Missing

Check:

- Axios `withCredentials: true`.
- Backend CORS allows `http://127.0.0.1:3001` with credentials.
- Cookie `Secure` and `SameSite` attributes are compatible with the environment.
- Frontend and backend consistently use `127.0.0.1` rather than mixing it with
  `localhost`.

### Backend Health Is Green But Auth Returns 500

Inspect the backend process logs and execute a database-backed request. On
June 10, 2026, the local environment returned:

```text
ModuleNotFoundError: No module named 'psycopg2'
```

The observed Docker configuration supplied a `postgresql://` URL to
`create_async_engine()`. Restore an async-compatible SQLAlchemy URL and driver
for the API and MCP services before attributing the failure to the frontend
adapter.

### Profile Backend Smoke Skips

The dedicated profile browser smoke test runs only when `PLAYWRIGHT_BACKEND=1`
and the backend is reachable on `http://127.0.0.1:5001`.

Use:

```bash
PLAYWRIGHT_BACKEND=1 pnpm test:e2e:backend
```

## Evidence To Attach

- Contract test output.
- Relevant Playwright output or screenshots.
- Preview frontend and backend URLs.
- Confirmation that cookies are present without exposing their values.
- Confirmation that a reset token is single-use.
