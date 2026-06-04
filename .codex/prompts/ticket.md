---
description: "Decompose a Linear ticket into a concrete, layered DDD + TDD + Hexagonal implementation plan"
argument-hint: "Paste the full ticket title and description here"
---
# Ticket analysis process

Decompose the ticket provided in arguments into a concrete, layered implementation plan following DDD + TDD + Hexagonal.

**Ticket Data:**
$ARGUMENTS

---

## 1. Parse the ticket

Extract:
- **What**: what needs to be built or changed
- **Who**: which actor (Candidate, BusinessAccount, SearchAgent, Admin)
- **Why**: business value
- **Constraints**: performance, security, limits

## 2. DDD mapping

Identify:
- **Bounded Context**: Users/Auth | Job Search | AI Analysis | Businesses/Integrations
- **Aggregate Root** affected
- **Domain rule** introduced or changed
- **New entities / value objects** needed
- **Cross-context dependencies** (does this need an anti-corruption layer?)

## 3. Acceptance criteria

Write clear, testable criteria:
```
Given <initial state>
When <action>
Then <expected result>
And <side effect if any>
```

## 4. Task breakdown

Order by dependency (what blocks what):

```
[ ] 1. Domain — 
[ ] 2. Application — <use case name>
[ ] 3. Fake — <in-memory repo update>
[ ] 4. Infrastructure — <repo/gateway change>
[ ] 5. Presentation — <route + DTO>
[ ] 6. Migration — <alembic revision if schema change>
[ ] 7. Tests — confirm all layers covered
```

## 5. Estimated complexity



| Area | Effort | Notes |
|---|---|---|
| Domain | XS / S / M / L | |
| Application | XS / S / M / L | |
| Infrastructure | XS / S / M / L | |
| Presentation | XS / S / M / L | |
| Tests | XS / S / M / L | |
| **Total** | | |

## 6. Start command

Which slash command to run next:
- New feature from scratch → `/prompts:new-usecase <context> <Name> "<description>"`
- New bounded context → `/prompts:new-bounded-context <name> "<description>"`
- Single behavior fix → `/prompts:tdd "<what to implement>"`
- Refactor existing code → describe scope and start with `/prompts:audit`