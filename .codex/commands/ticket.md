---
description: "Analyser un ticket Linear et produire un plan Sovrum exécutable"
argument-hint: "URL Linear, ID Linear ou description complète du ticket"
metadata:
  source: "frontend-app/.codex/prompts/ticket.md"
  migratedFrom: "prompt"
---

# /ticket

Analyse le ticket fourni dans `$ARGUMENTS` et transforme-le en plan d'exécution concret pour Sovrum.

Si `$ARGUMENTS` contient une URL Linear ou un identifiant comme `JOB-104`, récupère d'abord le ticket Linear avec les outils disponibles. Si le ticket contient des images, commentaires ou liens utiles, inspecte-les avant de conclure.

## Entrée

Ticket :

```text
$ARGUMENTS
```

## Règles

- Travaille dans le repo courant sauf demande explicite cross-repo.
- Pour `frontend-app`, applique Next.js, React, TypeScript strict, Clean Architecture pragmatique et vocabulaire Sovrum.
- Ne modifie rien pendant cette commande sauf si l'utilisateur demande explicitement d'implémenter.
- Si le ticket est ambigu, explicite les hypothèses et les risques.
- Ne promets pas de certifications, métriques ou fonctionnalités non livrées.

## Sortie attendue

Produis ce format :

```markdown
**Résumé**
<ce qui doit être livré en 2-4 phrases>

**Périmètre**
- Inclus :
- Exclus :

**Architecture**
- Domain :
- Application :
- Infrastructure :
- Presentation :
- Shared :

**Critères D'acceptation**
- Given ...

**Plan TDD**
- Test 1 :
- Test 2 :
- Test 3 :

**Plan D'implémentation**
1. ...
2. ...
3. ...

**Vérification**
- Commandes :
- Risques résiduels :
```

## Prochaine commande

Termine en recommandant la prochaine commande utile :
- `/tdd <cible>` pour implémenter par tests
- `/audit <périmètre>` si le ticket révèle une dette d'architecture
- `/review po <périmètre>` pour valider le produit avant livraison
