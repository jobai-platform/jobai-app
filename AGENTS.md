# JobAI Frontend Agent Notes

- Do not edit the backend repository from here.
- Frontend stack: Next.js App Router, React, TypeScript strict, Tailwind CSS, Vitest, Testing Library, Playwright, Storybook.
- Package manager: pnpm.
- Architecture: pragmatic Clean Architecture.
  - `src/domain`: entities and repository contracts.
  - `src/application`: use cases.
  - `src/infrastructure`: API adapters and fakes.
  - `src/presentation`: layouts, page components, forms.
  - `src/shared`: design system, utilities, config, composition root.
- Product posture: Swiss Sovereign AI, security-first, user-controlled workflows, quality over mass auto-apply.
