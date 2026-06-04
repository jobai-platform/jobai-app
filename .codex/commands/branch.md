---
description: "Créer ou basculer sur la branche Git issue d'un ticket Linear"
argument-hint: "URL Linear ou ID ticket (ex: JOB-104)"
metadata:
  source: "frontend-app-codex-workflows"
---

# /branch

Crée ou bascule sur la branche Git associée au ticket Linear fourni dans `$ARGUMENTS`.

## Entrée

```text
$ARGUMENTS
```

## Règles

- L'argument doit être une URL Linear ou un identifiant comme `JOB-104`.
- Récupère le ticket Linear avant toute action Git.
- Utilise en priorité le champ Linear `gitBranchName`.
- Si `gitBranchName` est absent, génère une branche à partir de l'identifiant et du titre au format :
  `feature/<issue-id-lowercase>-<slug-title>`.
- Ne crée pas de branche si le worktree contient des changements non commit qui risquent d'être mélangés sans les signaler.
- Ne modifie jamais les fichiers pendant cette commande.

## Workflow

1. Fetch Linear issue.
2. Extraire :
   - ID
   - titre
   - URL
   - `gitBranchName`
3. Vérifier `git status --short`.
4. Vérifier les branches locales.
5. Si la branche existe localement : `git switch <branch>`.
6. Sinon : `git switch -c <branch>`.
7. Résumer le résultat.

## Sortie

```markdown
**Branch**
- Ticket :
- Branch :
- Action : switched / created / blocked
- Worktree :
```
