---
name: ticket
description: Execute an existing Linear ticket in frontend-app. Use for implementation work, not ticket creation.
metadata:
  kind: project-ticket-execution
  owner: Atlas
---

# Atlas ticket execution

Use this skill only for an existing Linear ticket assigned to frontend-app.

1. Read the workspace `AGENTS.md`, `UBIQUITOUS_LANGUAGE.md`, `frontend-app/AGENTS.md` and the ticket description.
2. Check the ticket branch link and local Git status before editing. Preserve unrelated changes.
3. Map the ticket to routes, screens, use cases, adapters, components, states and API DTOs.
4. Reuse the design system and keep domain/application code independent from React and Next.js.
5. Add or update Vitest, Testing Library, Storybook and Playwright coverage as appropriate.
6. Run the narrowest relevant checks, then `pnpm check` or the applicable full checks.
7. Report changed files, API assumptions, visual states, tests and handoff status. Do not close the Linear ticket automatically.

Do not create a new Linear ticket from this skill; use the root `new-ticket` workflow for that.
