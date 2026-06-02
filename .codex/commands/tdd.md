---
description: "Exécuter un cycle TDD Sovrum pour une cible frontend ou backend"
argument-hint: "frontend|backend layer/domain/Name ou description du comportement"
metadata:
  source: "frontend-app/.codex/prompts/tdd.md"
  migratedFrom: "prompt"
---

# /tdd

Exécute un cycle TDD complet pour la cible fournie dans `$ARGUMENTS`.

## Entrée

```text
$ARGUMENTS
```

## Règles générales

- Test avant implémentation quand le comportement n'est pas déjà couvert.
- Les tests doivent nommer le comportement attendu, pas l'implémentation.
- Les use cases restent sans React, Next.js, Axios, fetch ou browser APIs.
- Les repositories/gateways sont injectés et testés avec fakes.
- Ne fais pas de refactor non lié au ticket.

## Frontend Sovrum

Architecture attendue :

- `src/domain` : types, erreurs, contrats repository.
- `src/application` : use cases testables avec fakes.
- `src/infrastructure` : adapters HTTP/fakes/stores.
- `src/presentation` : composants, pages, hooks.
- `src/shared` : UI, API client, composition root, config.

Mapping tests :

- Domain/Application : Vitest pur, zéro React.
- Presentation : Testing Library.
- Critical flows : Playwright si interaction utilisateur significative.

Commandes de validation :

```bash
pnpm lint
pnpm typecheck
pnpm test
```

## Backend Sovrum

Règles :

- Domain = zéro FastAPI, SQLAlchemy, Pydantic.
- Application = ports injectés, erreurs applicatives.
- Infrastructure = mapping ORM/HTTP isolé.
- Presentation = routes minces.

Commandes de validation :

```bash
poetry run pytest
```

## Cycle

1. **RED** : ajoute ou ajuste les tests ciblés, confirme ce qui échoue.
2. **GREEN** : implémente le minimum pour passer.
3. **REFACTOR** : nettoie seulement ce qui est nécessaire.
4. **VERIFY** : lance les commandes adaptées au périmètre.

## Sortie finale

Résume :

- tests ajoutés/modifiés
- code implémenté
- commandes passées
- risques restants
