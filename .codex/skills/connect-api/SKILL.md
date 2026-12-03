---
name: connect-api
description: Connecter un domaine frontend existant au backend FastAPI via un adaptateur HTTP Axios.
metadata:
  source: frontend-app/.claude/commands/connect-api.md
  migratedFrom: claude
  kind: command
---

# Connecter un domaine à l'API

Utiliser pour `/connect-api <domaine>` quand le contrat et le fake frontend existent et que l'adaptateur backend doit être branché.

Avant de coder, lire `../../../../UBIQUITOUS_LANGUAGE.md`, `AGENTS.md`, le contrat dans `src/domain/<domaine>/`, le fake et les tests existants. Vérifier l'endpoint réel dans `backend-api` ou via `/docs`; ne pas inventer de DTO, chemin ou statut.

## Structure réelle

```text
src/domain/<domain>/<domain>-repository.ts
src/application/<domain>/*-use-cases.ts
src/infrastructure/<domain>/fake-*-repository.ts
src/infrastructure/<domain>/http-*-repository.ts
src/infrastructure/<domain>/http-*-repository.test.ts
src/shared/config/env.ts
src/shared/api/composition-root.ts
```

Ne crée pas `src/shared/api/client.ts` par défaut : il n'existe pas actuellement. Les adaptateurs existants créent ou reçoivent leur `AxiosInstance`, utilisent `env.apiBaseUrl`, `withCredentials: true` et `SessionStore`.

## Workflow

1. Vérifier le backend :

```bash
curl -s http://localhost:5001/docs | head -5
```

2. Lire les schemas Pydantic et définir des DTO TypeScript explicites. Mapper `snake_case` de l'API vers le modèle métier du domaine.
3. Implémenter l'interface repository dans `src/infrastructure/<domain>/http-*-repository.ts`.
4. Suivre le pattern de refresh de session des adaptateurs auth/profile/analysis existants ; la navigation appartient à la présentation.
5. Convertir les erreurs Axios en erreurs du domaine ciblé (`400`, `401`, `403`, `404`, `422`, réseau).
6. Ajouter les tests avec `axios-mock-adapter`, en injectant un client Axios de test. Couvrir succès, payload, erreurs et refresh/401 si pertinent.
7. Mettre à jour `src/shared/api/composition-root.ts` uniquement pour le domaine ciblé, en respectant les flags existants (`NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_AUTH_REPOSITORY`, `PLAYWRIGHT_FAKE_AUTH`, etc.).

## Contraintes

- Les composants ne connaissent jamais Axios.
- Aucun appel direct à Ollama ou à un service de modèle.
- Ne pas supprimer un fake utilisé par Playwright ou les tests.
- Conserver les noms métier `Candidate`, `SearchAgent`, `JobPosting`, `AIAnalysis` et `Subscription`.

Validation :

```bash
pnpm lint
pnpm typecheck
pnpm test -- src/infrastructure/<domain>
```
