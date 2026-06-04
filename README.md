# JobAI Frontend

Next.js App Router frontend for JobAI, a Swiss Sovereign AI career-agent platform.

## Stack

- Next.js 15 App Router
- React 19
- TypeScript strict
- Tailwind CSS design tokens
- Vitest, Testing Library
- Playwright smoke tests
- Storybook
- Sentry dependency installed, initialization pending real DSN

## Architecture

The frontend uses Clean Architecture adapted to React:

- `src/domain`: product types and repository contracts.
- `src/application`: use cases.
- `src/infrastructure`: adapters and current fake repositories.
- `src/presentation`: routes-facing layouts, pages, and forms.
- `src/shared`: design system, utilities, config, composition root.

Backend calls are not wired yet. Current pages use typed fake repositories so the UI can evolve without promising unavailable integrations.

## Commands

```bash
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm e2e
pnpm build
pnpm storybook
```

The dev server binds to [http://127.0.0.1:3001](http://127.0.0.1:3001) because port 3000 is reserved for local backend observability services.

## MVP Skeleton

- Landing page
- Login and registration screens
- Protected `/app` shell
- Candidate profile skeleton
- SearchAgent skeleton
- Initial UI primitives: Button, Card, Input, Badge, StatusChip

## Verification

```bash
pnpm check
pnpm build
pnpm e2e
```

Install Playwright browsers once if needed:

```bash
pnpm exec playwright install chromium
```

## Product Principles

- Swiss Sovereign AI
- Security-first
- LPD/FINMA-aware posture
- User-controlled agentic workflow
- Quality over application volume
