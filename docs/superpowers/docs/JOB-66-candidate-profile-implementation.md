# JOB-66 Candidate Profile Implementation Notes

## Purpose

This document turns the spec and plan into an implementation guide for the frontend team.

## Source References

- Spec: [JOB-66 candidate profile read/edit spec](../specs/JOB-66-candidate-profile-read-edit.md)
- Plan: [JOB-66 candidate profile read/edit plan](../plans/2026-06-12-job-66-candidate-profile-read-edit.md)
- UX direction: `/Users/rsantos/Lab/jobai/design-system/Docs/Candidats/candidate-profile-design-direction.md`

## Recommended Architecture

### Domain

Represent the backend profile as a candidate-centric entity in `src/domain/profile`.

Keep the domain free of:

- React
- Next.js
- HTTP libraries
- backend snake_case DTOs

### Application

Use cases should stay thin and orchestration-focused:

- load candidate profile
- save candidate profile
- upload CV
- delete CV

### Infrastructure

The HTTP repository should:

- call the `/api/v1/candidates/me/profile` and `/api/v1/candidates/me/cv` endpoints
- map snake_case DTOs to the domain model
- map backend validation failures to stable frontend errors
- keep multipart upload logic isolated from presentation components

### Presentation

The profile page should be composed from dumb view components:

- profile header
- profile summary
- editable form sections
- CV card
- save/cancel actions
- error and success banners

## UI Notes

- Keep the layout restrained and dense.
- Prefer a single coherent edit form over scattered ad hoc controls.
- Use the existing Sovrum components, spacing, and focus states.
- Preserve keyboard navigation and visible focus rings.
- Do not add any fake profile metadata that the backend cannot persist.

## Data Mapping Notes

Backend fields that need explicit handling:

- `skills`: normalize, trim, lowercase, and deduplicate before submit.
- `desired_salary_min` and `desired_salary_max`: keep numeric coercion predictable and block reversed ranges.
- `remote_preference`: map the backend enum directly to a select or segmented control.
- `cv_url`: treat as server-managed data, not a free-text UX field.

## Testing Notes

### Unit tests

- repository DTO mapping
- salary range validation
- use-case success and failure paths
- form state transformations

### Component tests

- loading state
- read state
- edit state
- validation messages
- save disabled state
- CV upload/delete affordances

### E2E tests

- open profile page
- edit fields
- save profile
- observe persisted data after refresh
- upload and delete CV

## Implementation Risks

- The current design direction is broader than the backend contract.
- If the frontend tries to implement the full Athena flow now, it will drift from what the backend can persist.
- Keep the first release focused on the supported profile summary and CV workflow.

## Done Definition

- The profile page is real, editable, tested, and wired through the composition root.
- No presentation code depends on backend DTO shape.
- The repo documents the scope boundary so future work can extend the profile in a controlled way.
