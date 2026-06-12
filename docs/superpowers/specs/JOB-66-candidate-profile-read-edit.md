# JOB-66 — Candidate Profile Read/Edit Spec

## Context

The Candidate Profile screen currently exposes a read-only demo shell backed by a fake repository. JOB-66 replaces that shell with the real profile workflow for Sovrum candidates and connects it to the FastAPI contract already available in `backend-api`.

Athena's design direction for the broader candidate journey is the reference visual direction, but this ticket is intentionally scoped to the profile data that the backend currently supports.

## Goals

- Load the authenticated candidate's profile from the backend.
- Allow editing and saving of the supported profile fields.
- Support CV upload and removal from the same screen.
- Show a clear read state, edit state, loading state, empty state, and validation/error state.
- Keep the implementation inside the existing frontend Clean Architecture boundaries.

## Non-Goals

- Personal information, experience history, education, and privacy/consent sections.
- AI matching summary on the profile page.
- Backend changes.
- Direct HTTP calls from presentation components.
- Editing fields not represented by the backend profile contract.

## Backend Contract

Base path: `/api/v1`

### Get profile

- `GET /candidates/me/profile`
- Response: `CandidateProfileResponse`

### Update profile

- `PUT /candidates/me/profile`
- Request: `UpsertCandidateProfileRequest`
- Response: `CandidateProfileResponse`

### Upload CV

- `POST /candidates/me/cv`
- Multipart upload with field name `file`
- Response: `CVUploadResponse`

### Delete CV

- `DELETE /candidates/me/cv`
- Response: `204 No Content`

### Profile schema

The frontend must map the backend DTOs directly into a domain model. Supported fields:

- `current_title`
- `years_of_experience`
- `skills`
- `desired_salary_min`
- `desired_salary_max`
- `preferred_locations`
- `remote_preference`
- `bio`
- `cv_url`
- `is_complete`
- `created_at`
- `updated_at`

The backend `CandidateProfileResponse` auto-creates an empty profile for the current user, so the frontend should not treat a missing profile as a fatal error.

## Frontend Contract

The profile feature should expose a repository port in `src/domain/profile`, a use-case layer in `src/application/profile`, and an HTTP adapter in `src/infrastructure/profile`.

Recommended domain shape:

```ts
type CandidateProfile = {
  id: string | null;
  currentTitle: string;
  yearsOfExperience: number | null;
  skills: string[];
  desiredSalaryMin: number | null;
  desiredSalaryMax: number | null;
  preferredLocations: string[];
  remotePreference: "remote" | "hybrid" | "onsite" | "any";
  bio: string;
  cvUrl: string | null;
  isComplete: boolean;
  createdAt: string;
  updatedAt: string;
};
```

The domain should keep backend naming hidden from presentation code.

## UX Requirements

- The screen opens on a read view that clearly states whether the profile is complete.
- A primary action enters edit mode.
- Edit mode groups the supported fields into stable sections:
  - Profile summary
  - Career profile
  - Compensation and availability
  - CV
- Save and cancel actions must be visible without scrolling back to the top.
- Validation errors must stay inline and readable.
- Success feedback should be calm and explicit, not noisy.
- On narrow screens, sections stack vertically and actions remain accessible.

## States

### Loading

- Show skeletons or restrained placeholders while the profile loads.
- Do not render stale profile data before hydration completes.

### Empty

- The backend creates an empty profile, so the empty state is primarily a zero-data edit state.
- Explain which fields are required to make the profile useful for matching.

### Error

- Network and `5xx` errors should show a retryable error state.
- Validation failures from `PUT /candidates/me/profile` should map to field-level messages when possible.
- Auth failures should follow the existing session handling flow.

### Save Flow

- Optimistic UI is allowed only if rollback is trivial.
- Saving should disable repeated submissions.
- On success, refresh the displayed profile snapshot from the response body.

## Validation Rules

- Salary minimum must not exceed salary maximum.
- Years of experience must be a non-negative integer.
- Skills must be normalized and deduplicated.
- Text inputs must respect backend limits:
  - `current_title`: 255 chars
  - `bio`: 2000 chars
  - `cv_url`: 512 chars

## Acceptance Criteria

- Given an authenticated candidate, when they open `/app/profile`, then they see the real profile loaded from the backend.
- Given a candidate in edit mode, when they change profile fields and save, then the profile is persisted through `PUT /candidates/me/profile`.
- Given a candidate with a CV, when they upload a replacement CV, then the UI reflects the new file URL and metadata.
- Given a candidate with a CV, when they delete it, then the UI removes the CV reference and shows the empty CV state.
- Given invalid salary bounds or invalid field values, when the form is submitted, then the UI blocks submission and explains the problem inline.
- Given a backend or network failure, when the save fails, then the user can retry without losing the form state.
- Given the page is inspected, then presentation components do not call backend URLs directly.

## Open Questions

- If product wants the broader design-direction sections later, they should be split into follow-up tickets because the backend profile contract does not yet expose those fields.
- If an AI analysis summary is needed on the page, it should come from the dedicated analysis endpoints in a separate ticket so the profile edit flow stays focused.
