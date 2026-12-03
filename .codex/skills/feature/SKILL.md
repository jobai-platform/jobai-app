---
name: feature
description: Créer ou implémenter une feature frontend Sovrum dans l'architecture réelle de frontend-app.
metadata:
  source: frontend-app/.claude/commands/feature.md
  migratedFrom: claude
  kind: command
---

# Feature frontend

Utiliser pour `/feature <nom>` ou pour une demande de feature dans `frontend-app`.

Avant de coder, lire `../../../../UBIQUITOUS_LANGUAGE.md`, `AGENTS.md`, les conventions du domaine ciblé et la spec/ticket disponible. Ne pas créer l'ancienne structure `entities/use-cases/interfaces/frameworks` : ce dépôt utilise `src/domain`, `src/application`, `src/infrastructure` et `src/presentation`.

## Architecture

```text
src/domain/<domain>/              types métier, contrats repository, erreurs
src/application/<domain>/        use cases et orchestration
src/infrastructure/<domain>/     fake et adaptateurs HTTP Axios
src/presentation/<domain>/       pages, composants, hooks et composition UI
src/app/                         routes Next.js App Router
src/shared/                      design system, config, API et composition root
```

La dépendance va vers l'intérieur : `presentation/infrastructure → application → domain`. Le domaine ne doit importer ni React, ni Next.js, ni Axios, ni TanStack Query, ni les API navigateur.

## Workflow TDD

1. Définir le bounded context, le parcours utilisateur et les critères d'acceptation.
2. Identifier ou créer le contrat dans `src/domain/<domain>/`.
3. Écrire les tests de use case dans `src/application/<domain>/` avec un fake de `src/infrastructure/<domain>/`.
4. Implémenter les use cases sans React ni HTTP.
5. Implémenter ou compléter le fake, puis l'adaptateur HTTP Axios.
6. Brancher le domaine dans `src/shared/api/composition-root.ts` sans remplacer les autres services.
7. Créer la présentation dans `src/presentation/<domain>/` et la route dans `src/app/` si nécessaire.
8. Ajouter tests Testing Library, stories Storybook et Playwright pour les parcours critiques.

## Règles API et produit

- Utiliser `Sovrum` dans le copy visible et le vocabulaire de `../../../../UBIQUITOUS_LANGUAGE.md`.
- Le frontend ne parle jamais directement à Ollama ; il appelle le backend via les adaptateurs HTTP.
- Utiliser `env.apiBaseUrl` depuis `src/shared/config/env.ts`.
- Les adaptateurs suivent les patterns existants : Axios injecté ou créé localement, `withCredentials: true` lorsque nécessaire, `SessionStore` pour le token et le refresh.
- Lire les schemas Pydantic du backend avant de définir les DTO TypeScript ; ne pas deviner les champs ou statuts.
- Les composants appellent des hooks/use cases, jamais Axios directement.
- Utiliser les primitives et tokens existants ; gérer loading, error, empty, success, accessibilité et focus visible.

## Validation

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm e2e
pnpm check
```

Exécuter au minimum les tests ciblés avant `pnpm check`. Couvrir les erreurs API pertinentes (`400`, `401`, `403`, `404`, `422`) et vérifier qu'aucune arborescence legacy n'a été créée.
