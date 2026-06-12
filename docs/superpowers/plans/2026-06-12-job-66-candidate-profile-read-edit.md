# Plan - JOB-66 Candidate Profile Read/Edit

## Goal

Replace the current demo profile shell with a backend-backed candidate profile read/edit flow for Sovrum.

## Preconditions

- Backend exposes:
  - `GET /api/v1/candidates/me/profile`
  - `PUT /api/v1/candidates/me/profile`
  - `POST /api/v1/candidates/me/cv`
  - `DELETE /api/v1/candidates/me/cv`
- Auth is working in the current frontend environment.
- The design direction in `design-system/Docs/Candidats/candidate-profile-design-direction.md` is available as visual reference.

## Delivery Plan

1. Update the profile domain contract so it can represent the real backend profile shape instead of the current fake summary card.
2. Add application use cases for loading, updating, uploading CVs, and deleting CVs.
3. Implement an HTTP profile repository adapter that maps backend DTOs to the domain model.
4. Replace the current `/app/profile` demo page with a real profile screen that supports read and edit states.
5. Wire the new implementation into the composition root so the fake repository is no longer used in the target environment.
6. Add unit coverage for DTO mapping, salary validation, and use-case behavior.
7. Add component coverage for the profile editor states and the CV actions.
8. Add Playwright coverage for the end-to-end profile read/edit flow.

## Implementation Sequence

1. Start with contract shaping in `src/domain/profile` and `src/application/profile`.
2. Then add the infrastructure adapter and tests.
3. Next replace the page implementation in `src/app/app/profile/page.tsx` or its presentation equivalent.
4. Finally add browser verification against the local backend.

## Files Expected To Change

- `src/domain/profile/candidate-profile.ts`
- `src/domain/profile/profile-repository.ts`
- `src/application/profile/profile-use-cases.ts`
- `src/infrastructure/profile/http-profile-repository.ts`
- `src/infrastructure/profile/http-profile-repository.test.ts`
- `src/infrastructure/profile/fake-profile-repository.ts`
- `src/shared/api/composition-root.ts`
- `src/app/app/profile/page.tsx`
- `src/presentation/...` profile components and tests
- `tests/e2e/...` profile flow coverage

## Verification

```bash
pnpm test
pnpm lint
pnpm typecheck
pnpm e2e
```

## Exit Criteria

- The profile page uses the real backend contract in the configured target environment.
- The UI supports a complete edit/save cycle without leaking backend DTO details into presentation code.
- CV upload and delete behave correctly.
- The acceptance criteria in the spec are met.
