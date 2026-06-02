---
description: "Auditer l'architecture Sovrum et détecter les violations de couche"
argument-hint: "optionnel: chemin, domaine ou couche à auditer"
metadata:
  source: "frontend-app/.codex/prompts/audit.md"
  migratedFrom: "prompt"
---

# /audit

Audite le périmètre fourni dans `$ARGUMENTS`, ou tout le repo si aucun périmètre n'est donné.

## Entrée

```text
$ARGUMENTS
```

## Règles

- Ne modifie pas les fichiers pendant l'audit.
- Commence par inspecter la structure et les imports avec `rg`.
- Priorise les violations qui peuvent produire des bugs, casser les dépendances ou bloquer les tests.
- Donne des références fichier/ligne.

## Frontend Checks

Vérifie notamment :

- `src/domain` ne dépend pas de React, Next.js, Axios, TanStack Query, browser APIs.
- `src/application` ne dépend pas de React, Next.js, Axios, fetch direct, browser APIs.
- Les composants n'appellent pas directement HTTP quand un hook/use case existe.
- Les adapters infrastructure implémentent les contrats domain.
- La composition root reste le point de câblage.
- Les DTOs HTTP ne polluent pas le domain si une traduction est nécessaire.
- Les tests couvrent les use cases avec fakes quand il y a logique métier.

Commandes utiles :

```bash
rg "react|next/|axios|@tanstack|fetch\\(" src/domain src/application
rg "apiClient|axios|fetch\\(" src/presentation src/app
rg "create.*UseCases|Repository|Fake" src
```

## Backend Checks

Si le périmètre cible le backend :

- Domain sans SQLAlchemy, FastAPI, Pydantic.
- Application sans infrastructure.
- Routes minces.
- Repositories avec mapping domain/model explicite.
- Tests par couche.

## Rapport

Réponds dans ce format :

```markdown
**Audit Report**

**Clean**
- ...

**Violations**
- [file:line] impact, preuve, correction recommandée

**Warnings**
- [file:line] risque ou dette non bloquante

**Missing Tests**
- ...

**Next Actions**
1. ...
2. ...
```
