# JOB-115 — QA Sprint 2: Forgot/Reset Password Playwright Tests Specification

## Purpose

This specification defines the Playwright End-to-End (E2E) test scenarios to comprehensively validate the forgot password and reset password user flows in the Sovrum frontend application, expanding beyond the basic golden path scenarios already covered.

## References

- [Feature Specification: JOB-113 — Forgot / Reset Password Frontend](/docs/superpowers/specs/JOB-113-forgot-reset-password.md)
- [Implementation Plan: JOB-115 — QA Sprint 2: Forgot/Reset Password Playwright Tests](/docs/superpowers/plans/2026-06-11-job-115-qa-sprint-2-forgotreset-playwright.md)
- Existing unit tests: 
  - `src/app/(auth)/forgot-password/page.test.tsx`
  - `src/app/(auth)/reset-password/page.test.tsx`
  - `src/application/auth/password-reset-use-cases.test.ts`
- Existing E2E tests: `tests/e2e/auth-golden-paths.spec.ts` (GP6 scenarios 10-12)

## Test Environment

All tests execute against a local Next.js development server started by Playwright's webServer configuration with:
- `NEXT_PUBLIC_AUTH_REPOSITORY=fake` to use the in-memory fake repository
- Base URL: `http://127.0.0.1:3001`
- Test projects: Chromium (desktop), WebKit (desktop), and mobile (Pixel 5) - though GP6 scenarios run only on Chromium/WebKit desktop per existing skip condition

## Test Scenarios

### Forgot Password Flow (`/forgot-password`)

#### Scenario GP6.13: Invalid email format shows validation error
**Given** the user is on the forgot password page  
**When** the user enters an invalid email format (e.g., "not-an-email")  
**And** the user attempts to submit the form  
**Then** the submit button remains disabled  
**And** an email validation error message is visible: "Adresse email invalide"  
**And** no request is made to the backend authentication service  
**And** the generic confirmation message is NOT displayed

#### Scenario GP6.14: Empty email shows required field error
**Given** the user is on the forgot password page  
**When** the user leaves the email field empty  
**And** the user attempts to submit the form  
**Then** the submit button remains disabled  
**And** a required field error message is visible for the email field  
**And** no request is made to the backend authentication service  
**And** the generic confirmation message is NOT displayed

#### Scenario GP6.15: Anti-enumeration - identical response for all outcomes
**Given** the user is on the forgot password page  
**When** testing each of the following conditions:
  - A. Valid email format with simulated backend success
  - B. Invalid email format (client-side validation fails)
  - C. Empty email (client-side validation fails)  
  - D. Valid email format with simulated backend error (500 response)
**Then** in all cases:
  - The form displays the identical generic message: "Si un compte existe, un email a été envoyé."
  - The message is displayed in a status/alert container with appropriate styling
  - A "Return to login" link is present and functional
  - No differences in UI behavior that could reveal email existence

#### Scenario GP6.16: Network error preserves anti-enumeration
**Given** the user is on the forgot password page  
**And** the authentication service is configured to simulate a network error  
**When** the user enters a valid email address  
**And** the user submits the form  
**Then** the generic confirmation message is displayed: "Si un compte existe, un email a été envoyé."  
**And** no error-specific messaging is shown  
**And** the "Return to login" link remains visible and functional

### Reset Password Flow (`/reset-password?token=...`)

#### Scenario GP6.17: Missing token parameter shows invalid link message
**Given** the user navigates to `/reset-password` without a token query parameter  
**Then** the page displays:
  - Heading: "Lien expiré ou invalide"  
  - Description: "Demande un nouveau lien pour protéger ton compte Sovrum."
  - Primary CTA button linking to `/forgot-password`
  - The reset password form is NOT rendered
  - No requests are made to the backend authentication service

#### Scenario GP6.18: Weak password (too short) shows validation error
**Given** the user is on the reset password page with a valid token  
**When** the user enters a password shorter than 12 characters  
**And** the user attempts to submit the form  
**Then** the submit button remains disabled  
**And** a validation error is visible: "Minimum 12 caractères"  
**And** no request is made to the backend authentication service  
**And** the password field retains focus for correction

#### Scenario GP6.19: Missing uppercase letter shows validation error
**Given** the user is on the reset password page with a valid token  
**When** the user enters a password containing no uppercase letters (e.g., "securepass123!")  
**And** the user attempts to submit the form  
**Then** the submit button remains disabled  
**And** a validation error is visible: "Ajoute au moins une majuscule"  
**And** no request is made to the backend authentication service

#### Scenario GP6.20: Missing number shows validation error
**Given** the user is on the reset password page with a valid token  
**When** the user enters a password containing no digits (e.g., "SecurePassABCDEF!")  
**And** the user attempts to submit the form  
**Then** the submit button remains disabled  
**And** a validation error is visible: "Ajoute au moins un chiffre"  
**And** no request is made to the backend authentication service

#### Scenario GP6.21: Missing special character shows validation error
**Given** the user is on the reset password page with a valid token  
**When** the user enters a password containing no special characters (e.g., "SecurePass123")  
**And** the user attempts to submit the form  
**Then** the submit button remains disabled  
**And** a validation error is visible: "Ajoute au moins un caractère spécial"  
**And** no request is made to the backend authentication service

#### Scenario GP6.22: Mismatched passwords shows validation error
**Given** the user is on the reset password page with a valid token  
**When** the user enters a password and confirmation that do not match  
**And** the user attempts to submit the form  
**Then** the submit button remains disabled  
**And** a validation error is visible on the confirmPassword field: "Les mots de passe doivent correspondre"  
**And** no request is made to the backend authentication service  
**And** both password fields retain their values for correction

#### Scenario GP6.23: Network error during submit shows operational message
**Given** the user is on the reset password page with a valid token  
**And** the authentication service is configured to simulate a network error during reset  
**When** the user enters a valid new password and confirmation  
**And** the user submts the form  
**Then** an operational error message is visible: "Impossible de réinitialiser le mot de passe pour le moment. Réessaie dans quelques minutes."  
**And** the password fields are cleared for security  
**And** the user can attempt submission again after the error clears  
**And** no success redirect occurs

#### Scenario GP6.24: (Optional) Full cycle verification
**Given** a test user exists in the fake repository with known credentials  
**When** the user completes a forgot password flow for that user's email  
**And** the system simulates delivery of a reset token via email (extracted from fake repository state)  
**And** the user navigates to the reset password page with that token  
**And** the user enters a new valid password meeting policy D4  
**And** the user submits the reset form successfully  
**Then** the user is redirected to the login page with success reason  
**And** the user can log in using the new password  
**And** the old password no longer works  

## Test Implementation Guidelines

### Selectors and Locators
- Prefer `getByRole()` and `getByLabelText()` for accessible, resilient selectors
- Use `getByText()` for static text content when role/label not sufficient
- Avoid CSS selectors and brittle attributes (IDs, class names) when possible
- Reuse existing helper functions like `typeInto()` from auth-golden-paths.spec.ts

### Test Data
- Use email addresses following pattern: `candidate.gp6X@sovrum.ch` where X is scenario number
- Use strong password template: "SecurePass123!" for valid password tests
- Derive invalid/test passwords from the strong template by removing/altering requirements
- Keep test data consistent with existing GP6 scenarios where applicable

### Error Simulation
- For backend error simulation in fake repository, consider:
  - Special token values that trigger errors (e.g., "error-token")
  - Mocking specific service methods in test setup
  - Using error-inducing email domains if supported by fake implementation
- Preserve test isolation: reset mocks and state between scenarios

### Security Properties to Verify
- **Anti-enumeration**: Forgot password flow must never reveal whether an email is registered
  - Identical UI response for: valid email (success), valid email (backend error), invalid email, empty email
  - No differences in timing, messaging, or UI state that could leak information
- **Safe error messaging**: Operational errors show generic retry messages, not technical details
- **Token sensitivity**: Reset password tokens are treated as secrets and not logged/exposed

### Test Organization
- Add new scenarios as additional `test()` blocks within the existing `test.describe("Sprint 1 auth golden paths", () => { ... })` block in `auth-golden-paths.spec.ts`
- Maintain the existing skip condition for mobile: `test.skip(({ isMobile }) => isMobile, "GP auth runs on chromium and webkit desktop only.")`
- Use descriptive test names that clearly indicate the scenario being tested
- Follow the existing Arrange-Act-Assert pattern visible in current tests

## Acceptance Criteria

- [ ] All new Playwright test scenarios (GP6.13 through GP6.23) pass consistently in local development
- [ ] Tests execute successfully against the fake repository (`NEXT_PUBLIC_AUTH_REPOSITORY=fake`)
- [ ] No existing tests are broken or altered by these additions
- [ ] Test execution time remains reasonable (< 30 seconds for all GP6 scenarios)
- [ ] All security properties (anti-enumeration, safe error handling) are verified by test assertions
- [ ] Test code follows existing patterns and coding standards in the repository
- [ ] Appropriate test comments/documentation is included where scenarios are non-obvious

## Out of Scope

- Visual/regression testing (handled by Storybook or separate visual test suites)
- Performance/load testing
- Mobile-specific behavior beyond existing responsive checks in other test suites
- Integration with real backend services (covered by separate contract testing)
- Accessibility audits (covered by dedicated a11y testing tools)