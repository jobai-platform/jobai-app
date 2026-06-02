---
name: feature
description: Scaffold or implement a frontend feature in the Sovrum Clean Architecture structure. Use when the user invokes /feature or asks to create a feature.
---

# Feature Workflow

Create or modify a frontend feature using the existing repo structure:

- `src/domain/<domain>`
- `src/application/<domain>`
- `src/infrastructure/<domain>`
- `src/presentation/<domain>`
- `src/shared`

Read the current files before choosing names or abstractions. Prefer existing local patterns over new structure.

## Required Flow

1. Identify the domain and user-facing workflow.
2. Add or update domain types/contracts first.
3. Add application use cases with fake-backed Vitest tests.
4. Add infrastructure adapters only when the feature needs persistence or API access.
5. Add presentation components/pages/hooks.
6. Wire through the composition root.
7. Verify with `pnpm typecheck` and relevant tests.

## Product Constraints

- Use `Sovrum` in visible copy.
- Avoid language implying spam or mass auto-apply.
- Keep UI operational, restrained, and scannable.
