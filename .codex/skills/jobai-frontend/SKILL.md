---
name: jobai-frontend
description: "Utiliser pour tout travail dans frontend-app : Next.js 15, React 19, TypeScript strict, Clean Architecture et UI Sovrum."
---

# JobAI Frontend

## Core Workflow

- Do not edit the backend repository from frontend tasks unless the user explicitly asks for a cross-repo change.
- Use the product name `Sovrum` in user-facing copy and `JobAI` for repo/code context.
- Keep the frontend ignorant of Ollama. Frontend code calls backend APIs such as `/api/v1/analyses/`, never local LLM services.
- Prefer existing UI primitives, tokens, and folder conventions before adding new patterns.
- For feature work, keep entities/use cases independent of React and HTTP details.
- Do not create the legacy `entities/use-cases/interfaces/frameworks` tree; this repository uses `src/domain`, `src/application`, `src/infrastructure`, and `src/presentation`.

## Commands

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm e2e
pnpm storybook
pnpm check
```

The dev server script binds to `127.0.0.1:3001`.

## Architecture

The frontend uses pragmatic Clean Architecture.

- `src/domain`: entities, value objects, and repository contracts.
- `src/application`: use cases and orchestration.
- `src/infrastructure`: API adapters, persistence adapters, and fakes.
- `src/presentation`: layouts, page components, forms, and UI composition.
- `src/shared`: design system, utilities, config, API client, and composition root.

Dependency direction should remain inward: presentation/infrastructure may depend on application/domain, but domain must not depend on React, Next.js, Axios, TanStack Query, or browser APIs.

## Product And Copy Rules

- Brand shown to users: `Sovrum`.
- Avoid mass-auto-apply language. Product posture is Quality Over Spam and Human Control.
- Use Swiss-first vocabulary when relevant: `nLPD`, `OCE`, `Job-Room`, `CHF`.
- Do not claim unshipped or uncertified features such as ISO 27001, FINMA regulation, fake accuracy numbers, or fake customer logos.
- Candidate-facing UI can be direct and human; OCE/B2B surfaces should be fact-led and more formal.

## API Integration Rules

- Use `src/shared/api/client.ts` and the composition root instead of direct ad hoc `fetch` or Axios calls inside components.
- Components call hooks/use cases; HTTP adapters implement repository contracts.
- Align TypeScript DTOs with backend Pydantic schemas and status codes.
- Current adapters use injected Axios clients, `env.apiBaseUrl`, `withCredentials`, and `SessionStore`; follow those patterns instead of assuming a global `src/shared/api/client.ts`.
- Handle common API failures deliberately: 400, 401, 403, 404, 422, and network errors.

## UI Quality Bar

- Build actual workflow screens, not marketing shells, unless the task is explicitly a landing page.
- Use accessible controls, visible focus states, and useful loading/error/empty/success states.
- Use lucide icons when an icon is appropriate and already available.
- Keep operational UI restrained, dense, and scannable.
- Verify significant UI changes with Playwright or screenshots when a dev server is available.

## Testing

- Use Vitest and Testing Library for unit/component coverage.
- Use Playwright for critical flows and visual behavior when the change affects pages or interactions.
- Keep use case tests independent of React and HTTP by using fake repositories.
- Run `pnpm check` before finalizing broad frontend changes when feasible.
