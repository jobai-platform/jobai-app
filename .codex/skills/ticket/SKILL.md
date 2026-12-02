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
3. Confirm the ticket is engineering scope and resolve its Linear branch name.
4. If the branch does not exist, fast-forward pull `develop` and create the ticket branch from `origin/develop`; never work directly on `main` or `develop`.
5. Identify `QA|PO|BO` as required reviewers and move the ticket to `In Progress` before editing.
6. Map the ticket to routes, screens, use cases, adapters, components, states and API DTOs.
7. Reuse the design system and keep domain/application code independent from React and Next.js.
8. Add or update Vitest, Testing Library, Storybook and Playwright coverage as appropriate.
9. Run the narrowest relevant checks, then `pnpm check` or the applicable full checks.
10. Report changed files, API assumptions, visual states, tests and handoff status; list the required reviewers explicitly.
11. Move the ticket to `In Review`. Do not move it to `Done`; only the execution owner may do so after QA, PO and BO acceptance.
12. If review feedback arrives, move back to `In Progress`, address it, rerun checks, and return to `In Review`.

Do not create a new Linear ticket from this skill; use the root `new-ticket` workflow for that.
