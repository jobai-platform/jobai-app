---
description: "Workflow Git complet depuis ticket Linear: branche, vérifs, commit, push, PR draft"
argument-hint: "URL Linear ou ID ticket (ex: JOB-104)"
metadata:
  source: "frontend-app-codex-workflows"
---

# /ship

Exécute le workflow Git complet pour un ticket Linear : branche, vérifications, commit, push et PR draft.

## Entrée

```text
$ARGUMENTS
```

## Règles

- Récupère le ticket Linear en premier.
- Utilise obligatoirement `gitBranchName` comme nom de branche si présent.
- Ne mélange pas des changements non liés au ticket.
- Ne force-push pas.
- Ne crée pas une PR ready-for-review par défaut : utilise draft.
- Ne commit pas si `pnpm lint`, `pnpm typecheck` ou les tests pertinents échouent, sauf demande explicite.

## Workflow

1. Fetch Linear issue et extraire `gitBranchName`.
2. Vérifier `git status --short`.
3. Créer/basculer sur la branche Linear.
4. Inspecter le diff.
5. Lancer les vérifications adaptées :
   - `pnpm lint`
   - `pnpm typecheck`
   - `pnpm test`
6. Stager uniquement les fichiers liés.
7. Créer le commit avec référence Linear.
8. Push la branche.
9. Créer une PR GitHub draft.

## Sortie

```markdown
**Ship**
- Ticket :
- Branch :
- Checks :
- Commit :
- PR :
- Risks :
```
