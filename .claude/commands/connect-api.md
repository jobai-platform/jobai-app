---
description: Connecter un repository fake au backend FastAPI via HTTP adapter
argument-hint: domaine à connecter (ex: auth | search-agent | candidate-profile | billing)
---

@../../UBIQUITOUS_LANGUAGE.md

Domaine à connecter : $ARGUMENTS

---

## Prérequis

Vérifier que openapi.json est disponible :
  ls ~/Lab/jobai/openapi.json

Si absent, depuis la racine :
  make openapi

---

## Endpoints backend Sovrum

### auth
- POST /auth/token                  login email/password
- POST /users                       register
- GET  /auth/linkedin               OAuth redirect
- POST /auth/linkedin/callback      OAuth callback
- POST /auth/linkedin/link          link LinkedIn à un compte existant

### search-agent
- POST   /search-agents             create
- GET    /search-agents/me          list du candidat courant
- PUT    /search-agents/{agent_id}  update
- DELETE /search-agents/{agent_id}  delete
- POST   /search-agents/{agent_id}/run  run manuel

### candidate-profile
- GET  /candidates/me/profile       get profil
- PUT  /candidates/me/profile       update profil
- POST /candidates/me/cv            upload CV (multipart/form-data)
- DELETE /candidates/me/cv          delete CV

### billing
- GET  /stripe/subscriptions/me         subscription courante
- POST /stripe/checkout-session         créer session paiement Stripe

### À NE PAS connecter maintenant
- /api/v1/analyses/*   → sera connecté lors du sprint AI Analysis frontend

---

## À générer

### 1. HTTP Adapter
Fichier : src/infrastructure/$ARGUMENTS/http-$ARGUMENTS-repository.ts

Implémente le port : src/domain/$ARGUMENTS/$ARGUMENTS-repository.ts
Utilise : src/shared/api/client.ts (fetch typé avec Authorization header)

Gestion d'erreurs obligatoire :
- 400 → validation error (afficher message backend)
- 401 → redirect vers /login
- 403 → afficher message plan upgrade
- 404 → not found state
- 422 → erreur de validation Pydantic
- réseau down → retry ou message offline

### 2. Mise à jour composition-root
Fichier : src/shared/api/composition-root.ts

```typescript
const isTest = process.env.NODE_ENV === 'test'
export const <domain>Repository = isTest
  ? new Fake<Domain>Repository()
  : new Http<Domain>Repository()
```

### 3. Test de l'adapter HTTP
Mock fetch avec vi.stubGlobal('fetch', ...) ou msw.
Tester : succès, 401, 422, réseau down.