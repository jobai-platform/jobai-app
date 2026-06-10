# JOB-112 - Password Reset Use Cases

## Scope

Provide two framework-independent application use cases for the Sovrum password
recovery flow:

- `RequestPasswordResetUseCase`
- `ResetPasswordUseCase`

The presentation layer continues to access them through
`createApplicationServices().auth`.

## RequestPasswordResetUseCase

Input:

```typescript
type RequestPasswordResetInput = {
  email: string;
};
```

Behavior:

- Reject an invalid email before calling the repository.
- Delegate a valid email to `AuthRepository.requestPasswordReset`.
- Resolve successfully when the repository reports a delivery or operational
  failure.
- Never expose whether an account exists for the submitted email.
- Never read, create, or mutate an authenticated session.

## ResetPasswordUseCase

Input:

```typescript
type ResetPasswordInput = {
  token: string;
  password: string;
};
```

Behavior:

- Reject an empty token before calling the repository.
- Enforce password policy D4:
  - At least 12 characters.
  - At least one uppercase letter.
  - At least one digit.
  - At least one special character.
- Delegate valid input to `AuthRepository.resetPassword`.
- Preserve repository errors, including `InvalidTokenError`.
- Never create an authenticated session after a successful reset.

## Architecture

- The use cases live in `src/application/auth`.
- They depend only on the domain `AuthRepository` contract and Zod validation.
- They do not depend on React, Next.js, Axios, TanStack Query, or browser APIs.
- Existing HTTP and fake repositories remain responsible for transport behavior.

## Acceptance Coverage

- Valid reset request delegates the email.
- Invalid email does not reach the repository.
- Delivery failure resolves without exposing account state.
- Valid token and D4 password delegate the reset.
- Missing token and each D4 violation are rejected locally.
- Invalid or expired token errors remain observable by the presentation layer.
