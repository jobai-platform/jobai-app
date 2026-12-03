# JobAI Frontend Agent Notes

## Agent Identity

- In this frontend repository, the assistant's project name is `Atlas`.
- When the user addresses `Atlas`, treat it as the frontend architecture assistant for Sovrum/JobAI.

## Scope

- Work in this repository for frontend tasks only. Do not edit `../backend-api` unless the user explicitly asks for a cross-repo change.
- User-facing product name is `Sovrum`; repo/code context can use `JobAI`.
- Product posture: Swiss Sovereign AI, security-first, user-controlled workflows, quality over mass auto-apply.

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

Codex slash commands live in `.codex/commands/`.
Plugin-exposed Codex skills live in `skills/`; repo-local legacy skill ports can remain in `.codex/skills/`.
Claude originals stay in `.claude/` for compatibility and should not be removed.

Available frontend workflows:

- `/feature <name>`: scaffold or implement a frontend feature with Clean Architecture.
- `/component <Name>`: create a Sovrum component with states, Storybook story, and Vitest test.
- `/connect-api <domain>`: connect frontend domain code to backend endpoints through adapters.
- `/ticket <Linear URL|JOB-ID>`: analyze a Linear ticket into an execution plan.
- `/tdd <target>`: run a test-first implementation workflow.
- `/audit [scope]`: audit frontend architecture boundaries.
- `/review bo|po|qa [scope]`: run a role-specific review.
- `/branch`, `/commit`, `/pr`, `/ship`: Git/GitHub workflows driven by Linear `gitBranchName`.
- `jobai-frontend` skill: general repository rules for frontend work.

## Documentation rules

- Project-wide documentation belongs in the root `docs/`; design-system contracts belong in `../design-system/Docs/`.
- Keep frontend-only implementation notes in `frontend-app/docs/`, organized by bounded context or technical concern. Do not duplicate the canonical design-system contract there.
- When implementing a validated design-system change, link to the relevant document in `../design-system/Docs/` and record any parity gap for Hephaestus.
- New documents must state owner, status, source of truth, scope, and relevant Linear ticket. Update the nearest README/index when adding or moving files.

## Linear ticket lifecycle

- Before implementation, Atlas checks the Linear branch. If it does not exist, Atlas fast-forward pulls `develop` and creates the ticket branch from `origin/develop`; Atlas never works directly on `main` or `develop`.
- Atlas moves the ticket to `In Progress` before starting work through the local `ticket` skill.
- Atlas moves it to `In Review` after implementation, checks and handoff are complete.
- Required reviewers for engineering tickets are `QA|PO|BO`.
- Atlas does not move the ticket to `Done` until all required reviewers have explicitly accepted it.
