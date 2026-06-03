---
description: "Cycle TDD complet pour une entité domain ou un use case backend"
argument-hint: "layer/bounded-context/Name (ex: domain/job_search/SearchAgent)"
context_files:
  - "../../UBIQUITOUS_LANGUAGE.md"
---
# Instructions TDD

Cible TDD à traiter : $ARGUMENTS

## Règles absolues — Backend Sovrum

- Domain = ZÉRO import framework (pas SQLAlchemy, pas FastAPI, pas Pydantic)
- Test AVANT le code — jamais l'inverse
- Nom de test = comportement attendu, pas l'implémentation
- Fakes in-memory dans tests/fakes/<bounded-context>/

Mapping layer → fichier de test :
- domain/*         → tests/domain/<bc>/test_<name>.py
- application/*    → tests/application/<bc>/test_<name>.py
- infrastructure/* → tests/infrastructure/<bc>/test_<name>.py
- presentation/*   → tests/presentation/api/v1/test_<name>_routes.py

---

## Étape 1 — RED : écrire les tests

Génère le fichier de test complet.
Les tests doivent ÉCHOUER à ce stade.

Structure :

```python
"""
Tests TDD pour [Nom]
Bounded Context : [...]
Layer : [domain | application | infrastructure | presentation]
"""
import pytest
# Pour application : from tests.fakes.<bc>.in_memory_<repo> import InMemory<Repo>


class Test<Name>:

    def test_<comportement_nominal>(self):
        """[Description lisible — ce que le système DOIT faire]"""
        # Arrange
        # Act
        # Assert

    def test_<cas_erreur>(self):
        """[Description de l'erreur attendue]"""

    def test_<edge_case>(self):
        """[Description de l'edge case]"""
```

---

## Étape 2 — GREEN : implémentation minimale

Génère l'implémentation la plus simple possible pour faire passer les tests.
KISS : pas de sur-ingénierie.

---

## Étape 3 — REFACTOR

Propose les refactors sans changer le comportement.
Vérifier : noms alignés sur UBIQUITOUS_LANGUAGE.md, SOLID, DRY.

---

## Étape 4 — Validation

```bash
cd ~/Lab/jobai/backend-api
poetry run pytest tests/<layer>/<bc>/test_<name>.py -v
```

Tous les tests doivent passer avant de continuer.
Si des tests échouent → retour à l'Étape 2.

---

## Étape 5 — Documentation Postman

**Déclenchée uniquement si la cible TDD est une couche presentation/**
(routes FastAPI exposant un endpoint HTTP).

Pour les couches domain/, application/, infrastructure/ → passer directement.

Une fois les tests verts, générer la documentation Postman :

```
/postman [METHOD] /api/v1/[path]
```

Un endpoint implémenté sans doc Postman n'est pas terminé.
La doc Postman fait partie de la Definition of Done backend.

Collection Sovrum :
https://postman.co