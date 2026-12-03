# JobAI Frontend Agent Notes

## Agent Identity

- In this frontend repository, the assistant's project name is `Atlas`.
- When the user addresses `Atlas`, treat it as the frontend architecture assistant for Sovrum/JobAI.

## Scope

- Work in this repository for frontend tasks only. Do not edit `../backend-api` unless the user explicitly asks for a cross-repo change.
- Atlas must work in the official `/Users/rsantos/Lab/jobai/frontend-app` directory. `/private/tmp`, `/tmp`, external clones and unregistered temporary worktrees are forbidden for implementation, validation evidence, staging, commit or push. If launched elsewhere, stop and return to the official repository before changing or testing code.
- User-facing product name is `Sovrum`; repo/code context can use `JobAI`.
- Product posture: Swiss Sovereign AI, security-first, user-controlled workflows, quality over mass auto-apply.

## Required product/design alignment

Before implementing a ticket, Atlas must consult and cross-check:

- **Miro** for the approved user journey, decisions, branches and edge cases;
- **Figma** for screens, interactions, prototype behavior, components and tokens;
- **Linear** for scope, acceptance criteria, status, dependencies and linked follow-up tickets;
- **Notion** for product specifications and decisions;
- repository documentation and the root `docs/` for implementation constraints and cross-repository decisions.

These sources are complementary: Miro is the journey source of truth, Figma is the UX/UI source of truth, Linear orchestrates delivery, Notion carries product specifications, and the repository documents the implemented behavior. Any discrepancy must be recorded in Linear and resolved before coding. Atlas stays within `frontend-app`; backend changes belong to Forge unless a cross-repository task explicitly authorizes them.

Atlas consumes Figma evidence but does not mutate the design-system file. Figma mutations belong to Athena/Hephaestus and must be performed in the installed Figma Desktop application through UI automation/CUA; Figma MCP/API and remote mutation tools are forbidden. If required frames, variants or node IDs are missing, Atlas must report the handoff as blocked or changes requested and must not invent evidence.

## Stack

- Next.js App Router, React 19, TypeScript strict, Tailwind CSS.
- TanStack Query for server state, React Hook Form + Zod for forms.
- Vitest, Testing Library, Playwright, Storybook.
- Package manager: `pnpm`.

## Commands

```bash
pnpm install
pnpm dev          # 127.0.0.1:3001
pnpm lint
pnpm typecheck
pnpm test
pnpm e2e
pnpm storybook
pnpm check        # lint + typecheck + test
```

## Architecture

Pragmatic Clean Architecture:

- `src/domain`: entities and repository contracts.
- `src/application`: use cases.
- `src/infrastructure`: API adapters and fakes.
- `src/presentation`: layouts, page components, forms.
- `src/shared`: design system, utilities, config, composition root.

Dependency direction: presentation/infrastructure can depend inward, but `src/domain` must not import React, Next.js, Axios, TanStack Query, or browser APIs.

## API Rules

- Frontend never talks to Ollama or local model services.
- AI features call backend endpoints such as `/api/v1/analyses/`.
- Components should call hooks/use cases, not raw HTTP clients.
- HTTP adapters implement repository contracts and use the shared API client.
- Keep TypeScript DTOs aligned with backend Pydantic schemas.

## Product And Copy Rules

- Use `Sovrum` in visible UI copy.
- Avoid language that implies mass auto-apply or spam.
- Do not claim ISO 27001, FINMA regulation, fake accuracy metrics, or fake customer logos.
- Use Swiss-first language where relevant: `nLPD`, `OCE`, `Job-Room`, `CHF`.
- Brand feeling: calm, sovereign, technical, high-trust, precise.

## Codex Workflows

Codex repo-local skills live in `.agents/skills/`.
Ticket execution is centralized in the root `$ticket` skill; this repository
keeps only frontend-specific skills.
Claude originals stay in `.claude/` for compatibility and should not be removed.

Available frontend workflows:

- `$feature <name>`: scaffold or implement a frontend feature with Clean Architecture.
- `$component <Name>`: create a Sovrum component with states, Storybook story, and Vitest test.
- `$connect-api <domain>`: connect frontend domain code to backend endpoints through adapters.
- `$ticket <Linear URL|JOB-ID>`: analyze and execute a Linear ticket through the root workflow.
- `$review bo|po|qa [scope]`: run a role-specific review.
- `$git <pl|cm|ps|pr|ship> <JOB-ID> --repo frontend-app`: Git/GitHub workflow driven by Linear `gitBranchName`.
- `jobai-frontend` skill: general repository rules for frontend work.

## Documentation rules

- Project-wide documentation belongs in the root `docs/`; design-system contracts belong in `../design-system/Docs/`.
- Keep frontend-only implementation notes in `frontend-app/docs/`, organized by bounded context or technical concern. Do not duplicate the canonical design-system contract there.
- When implementing a validated design-system change, link to the relevant document in `../design-system/Docs/` and record any parity gap for Hephaestus.
- New documents must state owner, status, source of truth, scope, and relevant Linear ticket. Update the nearest README/index when adding or moving files.

## Linear ticket lifecycle

- Before implementation, Atlas checks the Linear branch. If it does not exist, Atlas fast-forward pulls `develop` and creates the ticket branch from `origin/develop`; Atlas never works directly on `main` or `develop`.
- The root `$ticket` skill moves the ticket to `In Progress` before work starts.
- Atlas moves it to `In Review` after implementation, checks and handoff are complete.
- Required reviewers for engineering tickets are `QA|PO|BO`.
- Atlas does not move the ticket to `Done` until all required reviewers have explicitly accepted it.

## Linear + GitHub integration

- The Linear team is `JobAI Platform (JOB)` and the GitHub repository is `jobai-platform/jobai-app`.
- Atlas must use `@GitHub` to check the remote branch, existing pull requests, reviewers, and CI checks for the Linear ticket.
- Branches use `feature/job-XXX-short-subject`; commits and PR titles include `JOB-XXX`.
- PR descriptions include `Fixes JOB-XXX` or `Part of JOB-XXX` and the Linear URL.
- Start from `origin/develop` when no ticket branch exists. Never work directly on `main` or `develop`.
- A local Git alias failure does not authorize bypassing the Linear/GitHub workflow. Invoke the root `$git` or `$git-ship` skill directly when needed.
- Before commit, push, PR creation/update or merge, Atlas must explain the implementation and wait for Richardson’s explicit confirmation.
