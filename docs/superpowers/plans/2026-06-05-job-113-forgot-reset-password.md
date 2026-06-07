# Plan — JOB-113 Forgot / Reset Password

## Branch

`feature/job-113-frontend-pages-forgot-password-reset-password-composants`

## Steps

1. Audit frontend auth contracts and backend auth routes.
2. Extend auth repository/use cases with password reset methods.
3. Add HTTP adapter calls and fake adapter behavior.
4. Build `/forgot-password` and `/reset-password` pages/components.
5. Add Testing Library coverage for submit, redirect, invalid token, and weak password.
6. Extend Playwright auth golden paths with GP6 scenarios 10-12.
7. Validate with lint, typecheck, unit tests, and relevant E2E.

## Backend Finding

Backend PR #48 is open for `ForgotPasswordUseCase` and `IEmailGateway`, but presentation routes are still out of scope there. The frontend implementation documents and targets the expected reset contract, while the rest of the auth adapter is wired to the current FastAPI routes: `/auth/token`, `/auth/register`, `/auth/refresh`, `/auth/logout`, `/auth/linkedin/callback`, and `/users/me`.

## Review Checklist

- UI copy uses Sovrum and avoids account enumeration.
- Domain/application layers stay framework-free.
- Components call use cases through the composition root.
- Reset flow never creates a session automatically.
- Success redirects to `/login?reason=password_reset_success`.
- Invalid token offers a safe retry path through `/forgot-password`.
