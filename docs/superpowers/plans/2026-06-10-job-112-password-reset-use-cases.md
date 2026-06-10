# Plan - JOB-112 Password Reset Use Cases

## Goal

Extract password recovery orchestration from the general auth service into two
independently testable application use cases without changing the existing UI
integration.

## Steps

1. Add focused unit tests for request and reset validation and delegation.
2. Implement `RequestPasswordResetUseCase` with anti-enumeration behavior.
3. Implement `ResetPasswordUseCase` with D4 password validation.
4. Delegate the existing `createAuthUseCases` methods to the dedicated classes.
5. Run focused auth tests, type checking, linting, and the complete test suite.

## Files

- Create: `src/application/auth/password-reset-use-cases.ts`
- Create: `src/application/auth/password-reset-use-cases.test.ts`
- Modify: `src/application/auth/auth-use-cases.ts`
- Create: `docs/superpowers/specs/JOB-112-password-reset-use-cases.md`
- Create: `docs/superpowers/plans/2026-06-10-job-112-password-reset-use-cases.md`

## Compatibility

- `services.auth.requestPasswordReset(input)` remains unchanged.
- `services.auth.resetPassword(input)` remains unchanged.
- Repository contracts, HTTP endpoints, and presentation components remain
  unchanged.
