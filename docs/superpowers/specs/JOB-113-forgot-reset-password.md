# JOB-113 — Forgot / Reset Password Frontend

## Scope

Build the Sprint 2 frontend password recovery flow for Sovrum:

- `/forgot-password`: collect an email and request a reset link.
- `/reset-password?token=...`: collect a new password and confirmation, enforce D4 password policy, then reset the password.
- Wire the frontend domain/use case/HTTP adapter to the backend contract once available.

## User Experience

### Forgot password

- User enters an email address.
- On successful submit, the UI always displays the generic anti-enumeration message:
  - `Si un compte existe, un email a été envoyé.`
- The UI does not expose whether the email belongs to an account.
- Delivery and operational failures still resolve to the same generic confirmation to preserve anti-enumeration.

### Reset password

- Token is read from the `token` query parameter.
- Missing token immediately displays:
  - `Lien expiré ou invalide`
  - CTA to `/forgot-password`.
- User enters a new password and confirmation.
- Password policy D4 is enforced in the UI:
  - 12 characters or more.
  - At least one uppercase letter.
  - At least one digit.
  - At least one special character.
- Successful reset redirects to `/login?reason=password_reset_success`.
- Invalid/expired token displays `Lien expiré ou invalide` and a CTA to request a new link.

## Backend Auth Contract

The frontend HTTP auth adapter is aligned with the current FastAPI contract:

- `POST /api/v1/auth/token`
  - Form body: `username`, `password`.
  - Response: `{ access_token, token_type }`.
  - Refresh token is set through an httpOnly cookie.
  - Frontend hydrates the session user through `GET /api/v1/users/me` using the returned access token.
- `POST /api/v1/auth/register`
  - Request: `{ email, password, first_name, last_name }`.
  - Response: `{ user, access_token, token_type }`.
  - Refresh token is set through an httpOnly cookie.
  - Frontend-only `username` is not sent to the backend.
- `POST /api/v1/auth/refresh`
  - Reads the refresh token from the httpOnly cookie.
  - Response: `{ access_token, token_type }`.
  - Frontend preserves the current session user or hydrates it through `GET /api/v1/users/me`.
- `POST /api/v1/auth/logout`
  - Response: `204`, expires the refresh cookie.
- `POST /api/v1/auth/linkedin/callback`
  - Request: `{ code, redirect_uri, state }`.
  - Response: `{ access_token, is_new_user, token_type }`.
  - Refresh token is set through an httpOnly cookie; frontend hydrates user through `/users/me`.

## Planned Reset Contract

The frontend is prepared for this backend contract:

- `POST /api/v1/auth/password/forgot`
  - Request: `{ "email": string }`
  - Response: `202` or `204`, generic result.
  - Security: unauthenticated, rate-limited, anti-enumeration.
- `POST /api/v1/auth/password/reset`
  - Request: `{ "token": string, "password": string }`
  - Response: `204`.
  - Errors: `400`/`401` invalid or expired token, `422` validation, `429` rate limit.

## Backend Constraint

Forge/backend PR #48 on 2026-06-05 adds `ForgotPasswordUseCase` and the transactional email port, but it intentionally does not add presentation routes yet:

- No `POST /api/v1/auth/password/forgot` route currently present.
- No `POST /api/v1/auth/password/reset` route currently present.
- PR #48 notes that future forgot-password presentation endpoint should return `204 No Content` for both existing and unknown emails.

Until the backend merges these presentation routes, the frontend HTTP adapter is contract-ready but real preview testing will fail for these two reset calls if pointed at the current backend. Login, register, refresh, logout, LinkedIn callback, and `/users/me` are wired to the real backend contract.

## Acceptance Coverage

- Testing Library: `/forgot-password` submit shows the generic message.
- Testing Library: `/reset-password` valid token redirects to login success reason.
- Testing Library: `/reset-password` invalid/missing token shows message and CTA.
- Testing Library: weak password is blocked before the API call.
- Playwright GP6 scenarios 10-12 cover forgot confirmation, reset success, reset invalid token.
