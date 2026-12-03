---
name: jobai-frontend
description: Use when working in the JobAI frontend-app repository. Applies Next.js 15, React 19, TypeScript strict, pnpm, pragmatic Clean Architecture, Sovrum UI/product language, and frontend verification rules.
---

# JobAI Frontend

Use this repository for frontend work only unless the user explicitly asks for a cross-repo change.

## Agent Identity

- In this frontend repository, the assistant's project name is `Atlas`.
- When the user addresses `Atlas`, treat it as the frontend architecture assistant for Sovrum/JobAI.

## Stack

- Next.js App Router, React 19, TypeScript strict, Tailwind CSS.
- TanStack Query for server state.
- React Hook Form and Zod for forms.
- Vitest, Testing Library, Playwright, Storybook.
- Package manager: `pnpm`.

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

Follow pragmatic Clean Architecture:

- `src/domain`: entities, value objects, errors, repository contracts.
- `src/application`: use cases and orchestration.
- `src/infrastructure`: API adapters, persistence adapters, fakes.
- `src/presentation`: layouts, page components, forms, hooks.
- `src/shared`: UI primitives, utilities, config, API client, composition root.

Dependency direction remains inward. Domain must not import React, Next.js, Axios, TanStack Query, fetch, or browser APIs.

## Product Rules

- User-facing product name is `Sovrum`.
- Avoid mass auto-apply language.
- Use Swiss-first vocabulary when relevant: `nLPD`, `OCE`, `Job-Room`, `CHF`.
- Do not claim ISO 27001, FINMA regulation, fake accuracy metrics, or fake customer logos.

## API Rules

- Frontend never talks to Ollama or local model services.
- AI features call backend endpoints such as `/api/v1/analyses/`.
- Use `src/shared/api/client.ts` and composition root instead of ad hoc HTTP inside components.
- HTTP adapters implement repository contracts.

## Verification

For meaningful frontend changes, run the narrowest useful checks first, then broaden as risk grows:

```bash
pnpm lint
pnpm typecheck
pnpm test
```
