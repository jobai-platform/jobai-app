---
description: "Créer une Pull Request GitHub draft depuis le ticket Linear"
argument-hint: "URL/ID Linear + optionnel: base branch"
metadata:
  source: "frontend-app-codex-workflows"
---

# /pr

Crée une Pull Request GitHub draft pour la branche courante, en utilisant le ticket Linear fourni dans `$ARGUMENTS`.

## Entrée

```text
$ARGUMENTS
```

## Règles

- Récupère le ticket Linear avant de créer la PR.
- La branche source doit correspondre au champ Linear `gitBranchName`.
- Si la branche courante diffère, bloque et propose `/branch <ticket>`.
- Vérifie que la branche est poussée sur `origin`.
- Crée une PR en draft sauf demande explicite contraire.
- Le titre PR doit commencer par l'ID Linear :
  `JOB-104 — <ticket title>`
- Le corps PR doit inclure résumé, scope, tests, risques, lien Linear.
- N'invente pas de résultats de tests : utilise uniquement les commandes réellement exécutées.

## Workflow

1. Fetch Linear issue.
2. Vérifier branche courante.
3. Vérifier remote : `git remote -v`.
4. Vérifier status : `git status --short`.
5. Si nécessaire, push : `git push -u origin <branch>`.
6. Créer la PR GitHub draft.
7. Résumer avec URL PR.

## Template PR

```markdown
## Summary
- 

## Scope
- 

## Verification
- [ ] `pnpm lint`
- [ ] `pnpm typecheck`
- [ ] `pnpm test`

## Risk
- 

Linear: <issue-url>
```

## Sortie

```markdown
**Pull Request**
- Ticket :
- Branch :
- Base :
- Draft :
- URL :
```
