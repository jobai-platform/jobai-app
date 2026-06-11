# JOB-115 — QA Sprint 2: Forgot/Reset Password Playwright Tests

## Objective

Expand Playwright E2E test coverage for the forgot password and reset password flows beyond the basic GP6 scenarios 10-12 to ensure comprehensive validation, error handling, and security coverage.

## Scope

Add Playwright test scenarios for:
- Forgot password input validation (invalid/empty email)
- Forgot password anti-enumeration guarantees (generic messages on success/error)
- Reset password input validation (weak password, missing requirements, mismatched passwords)
- Reset password token handling (missing token)
- Reset password error handling (network failures)
- Optional: End-to-end password reset verification cycle

## Related Issues

- Implements frontend specification from [JOB-113](https://linear.app/jobai-platform/issue/JOB-113/forgot-reset-password)
- Expands upon existing Playwright GP6 scenarios 10-12 in `tests/e2e/auth-golden-paths.spec.ts`
- Complements existing unit tests in `__tests__/` and `*.test.ts` files

## Test Scenarios to Add

### Forgot Password Flow
1. **Invalid email format** - Shows email validation error, does not submit
2. **Empty email** - Shows required field error, does not submit  
3. **Anti-enumeration guarantee** - Identical generic message for:
   - Valid email (simulated success)
   - Invalid email format (client-side validation)
   - Empty email (client-side validation)
   - Simulated backend error (4xx/5xx response)

### Reset Password Flow
1. **Missing token parameter** - Shows "Lien expiré ou invalide" message with CTA to forgot password
2. **Weak password (too short)** - Shows "Minimum 12 caractères" validation error
3. **Missing uppercase** - Shows "Ajoute au moins une majuscule" validation error
4. **Missing number** - Shows "Ajoute au moins un chiffre" validation error
5. **Missing special character** - Shows "Ajoute au moins un caractère spécial" validation error
6. **Mismatched passwords** - Shows "Les mots de passe doivent correspondre" validation error
7. **Network error during submit** - Shows operational error message, preserves form state
8. *(Optional) Full cycle* - Request reset → simulate email token delivery → reset with new password → verify login works with new password

## Acceptance Criteria

- [ ] All new Playwright test scenarios pass in local development
- [ ] Tests use `NEXT_PUBLIC_AUTH_REPOSITORY=fake` to isolate frontend behavior
- [ ] Test selectors prioritize accessibility attributes (labels, role, text content)
- [ ] Tests follow existing code patterns in `auth-golden-paths.spec.ts`
- [ ] New scenarios are added as additional test blocks under the existing GP6 describe block
- [ ] Test data uses consistent email/password naming conventions (e.g., `candidate.gp6X@sovrum.ch`)
- [ ] No test exceeds 15-second expectation timeout
- [ ] Tests clean up state appropriately (no shared state between scenarios)

## Dependencies

- Playwright @1.56.1 (configured in `playwright.config.ts`)
- Next.js dev server (starts automatically via webServer config)
- Fake repository implementation (via `NEXT_PUBLIC_AUTH_REPOSITORY=fake`)
- Existing Test Utilities: `typeInto()` helper function from auth-golden-paths.spec.ts

## Open Questions

1. Should the optional full-cycle test (scenario 8) be included, given it requires simulating email token delivery?
2. Are there any additional validation edge cases specific to the Zod schema that should be tested?
3. Should we test responsive/mobile behavior for these flows, or is that covered elsewhere?

## Notes

- The fake repository already simulates successful responses for valid inputs
- To simulate errors, we may need to mock the service layer or use special test tokens
- All tests must maintain the anti-enumeration property: forgotten password flow must never reveal whether an email exists in the system