---
description: "Créer un commit Git propre lié à un ticket Linear"
argument-hint: "URL/ID Linear + message optionnel"
metadata:
  source: "frontend-app-codex-workflows"
---

# /commit

Prépare et crée un commit Git propre pour le ticket fourni dans `$ARGUMENTS`.

## Entrée

```text
$ARGUMENTS
```

## Règles

- Récupère le ticket Linear si une URL ou un ID est fourni.
- Vérifie que la branche courante correspond au `gitBranchName` Linear. Si ce n'est pas le cas, signale l'écart avant de commit.
- Inspecte `git status --short` et `git diff --stat`.
- Ne stage pas automatiquement des fichiers manifestement non liés au ticket.
- Si des changements non liés existent, liste-les et demande confirmation avant de les inclure.
- Message de commit recommandé :
  - `feat(<scope>): <summary>` pour feature
  - `fix(<scope>): <summary>` pour bug
  - `test(<scope>): <summary>` pour tests seulement
  - `chore(<scope>): <summary>` pour workflow/config
- Ajoute l'ID Linear dans le corps du commit.

## Workflow

1. Fetch Linear issue si applicable.
2. Vérifier branche courante.
3. Lire le diff.
4. Proposer la liste de fichiers à stager.
5. Exécuter `git add <files>` uniquement pour les fichiers liés.
6. Exécuter `git commit -m "<subject>" -m "Linear: <issue-url-or-id>"`.
7. Résumer le commit créé.

## Sortie

```markdown
**Commit**
- Ticket :
- Branch :
- Files :
- Message :
- Commit :
```
