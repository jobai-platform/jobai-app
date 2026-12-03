---
description: "Revue ciblée Sovrum en mode BO, PO ou QA"
argument-hint: "bo|po|qa [chemin, diff, ticket ou description]"
metadata:
  source: "frontend-app-codex-workflows"
---

# /review

Effectue une revue ciblée selon le premier argument :

- `bo` : Business Owner, valeur métier, risques business, posture Sovrum.
- `po` : Product Owner, critères d'acceptation, UX, cohérence produit, scope.
- `qa` : Quality Assurance, bugs, cas limites, tests, régressions.

Si le mode n'est pas fourni, demande lequel utiliser avant de continuer.

## Entrée

```text
$ARGUMENTS
```

## Règles communes

- Adopte une posture de review : findings d'abord, synthèse ensuite.
- Ne modifie pas les fichiers pendant cette commande sauf demande explicite.
- Appuie les constats sur des références concrètes : ticket, fichier/ligne, test, screenshot ou diff.
- Pour le frontend, applique les règles Sovrum : calme, souverain, sécurité-first, pas de mass auto-apply, pas de claims faux.

## Mode BO

Évalue :

- valeur business et clarté du problème
- alignement avec Swiss Sovereign AI
- risques de promesse excessive, conformité, confiance
- impact sur OCE, candidat, admin ou business account
- métriques ou signaux de succès réalistes

Sortie :

```markdown
**BO Review**

**Blocking**
- ...

**Risks**
- ...

**Business Fit**
- ...

**Decision**
Ship / Ship With Changes / Do Not Ship
```

## Mode PO

Évalue :

- conformité aux critères d'acceptation
- clarté des états loading/error/empty/success
- ergonomie du workflow
- cohérence copy et design Sovrum
- scope creep ou dépendances manquantes

Sortie :

```markdown
**PO Review**

**Findings**
- ...

**Acceptance Criteria**
- Met :
- Missing :

**UX Notes**
- ...

**Decision**
Accepted / Needs Changes
```

## Mode QA

Évalue :

- bugs et régressions probables
- edge cases
- erreurs réseau/auth/status
- accessibilité de base
- tests manquants
- commandes de validation à lancer

Sortie :

```markdown
**QA Review**

**Findings**
- [severity] [file:line] bug, preuve, correction

**Test Gaps**
- ...

**Verification**
- Commands run:
- Commands still needed:

**Decision**
Pass / Fail
```
