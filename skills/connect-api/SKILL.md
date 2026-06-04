---
name: connect-api
description: Connect a fake frontend repository to real FastAPI backend endpoints through adapters. Use when the user invokes /connect-api or asks to wire a domain to the backend.
---

# Connect API Workflow

Connect frontend domain code to backend endpoints without putting HTTP inside components.

## Rules

- Components call hooks/use cases, not raw HTTP.
- HTTP adapters implement domain repository contracts.
- Use `src/shared/api/client.ts`.
- DTOs must match backend Pydantic schemas.
- Handle common failures deliberately: 400, 401, 403, 404, 409, 422, network errors.

## Flow

1. Inspect the backend schema/endpoint if available.
2. Update or create domain repository contract.
3. Implement `src/infrastructure/<domain>/http-<domain>-repository.ts`.
4. Keep fake repository available for tests/demo mode.
5. Wire repository selection in composition root.
6. Add adapter tests or use-case tests with fakes as appropriate.
