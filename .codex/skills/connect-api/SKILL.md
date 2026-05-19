---
name: connect-api
description: "Connecter un repository fake au backend FastAPI réel via Axios Use when the user invokes /connect-api or asks for this workflow."
metadata:
  source: "frontend-app/.claude/commands/connect-api.md"
  migratedFrom: "claude"
  kind: "command"
---

# Connect Api

Codex port of Claude command `frontend-app/.claude/commands/connect-api.md`.

Invocation: `/connect-api [arguments]`.

Codex adaptation rules:
- Treat `$ARGUMENTS`, `$1`, `$2`, etc. as the user's supplied arguments or request text.
- Treat Claude `@path` references as files to read from the current repo or workspace; if the exact relative path does not resolve, locate the nearest matching file before proceeding.
- Execute shell examples only when they are relevant to the user's current request and safe under the active Codex approval policy.
- Keep outputs, reports, and generated files in the paths requested below unless the user directs otherwise.

---

@../../UBIQUITOUS_LANGUAGE.md

Domaine à connecter : $ARGUMENTS

---

## Principe

Le Frontend appelle directement le Backend FastAPI (http://localhost:5001).
Pas d'openapi.json, pas de génération de types — les types TypeScript
sont écrits à la main en miroir des schemas Pydantic du backend.

À chaque feature Frontend, le Backend a déjà l'endpoint implémenté et testé.
Le travail ici est uniquement de brancher le repository fake sur le vrai HTTP.

---

## Étape 1 — Vérifier l'endpoint backend

Avant d'écrire une ligne de code frontend, confirmer que l'endpoint existe :

```bash
# Backend doit tourner
cd ~/Lab/jobai/backend-api
poetry run uvicorn app.main:app --reload --port 5001

# Vérifier que l'endpoint répond
curl -s http://localhost:5001/docs | head -5

# Ou directement tester l'endpoint ciblé
curl -X POST http://localhost:5001/<endpoint> \
  -H "Content-Type: application/json" \
  -d '{...}'
```

---

## Étape 2 — Client Axios de base

Fichier : src/shared/api/client.ts
(Créer si absent, compléter si existe déjà)

```typescript
import axios from 'axios'

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5001',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor — inject JWT token sur chaque requête
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor — gestion globale 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)
```

---

## Étape 3 — Types TypeScript

Écrire les types manuellement en miroir des schemas Pydantic du backend.
Consulter directement les fichiers :
  backend-api/app/presentation/api/v1/schemas/<domaine>.py

Ne pas deviner — ouvrir le fichier Python et recopier la structure en TypeScript.

Exemple pour search-agent (depuis schemas/job_search.py) :

```typescript
// src/domain/search-agent/SearchAgent.ts

export interface SearchAgent {
  id: string
  candidate_id: string
  title: string
  location: string | null
  remote_only: boolean
  keywords: string[]
  salary_min: number | null
  easy_apply_only: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CreateSearchAgentPayload {
  title: string
  location?: string
  remote_only?: boolean
  keywords: string[]
  salary_min?: number
  easy_apply_only?: boolean
}

export interface UpdateSearchAgentPayload {
  title?: string
  location?: string
  remote_only?: boolean
  keywords?: string[]
  salary_min?: number
  easy_apply_only?: boolean
  is_active?: boolean
}
```

---

## Étape 4 — HTTP Adapter

Fichier : src/infrastructure/$ARGUMENTS/http-$ARGUMENTS-repository.ts

Implémente le port : src/domain/$ARGUMENTS/$ARGUMENTS-repository.ts
Utilise : apiClient depuis src/shared/api/client.ts

### Endpoints par domaine

**auth**
- POST /auth/token                    → login (form-data : username + password)
- POST /users                         → register
- GET  /users/me                      → profil courant
- GET  /auth/linkedin                 → OAuth redirect URL
- POST /auth/linkedin/callback        → OAuth callback
- POST /auth/linkedin/link            → lier LinkedIn à un compte existant

**search-agent**
- GET    /search-agents/me            → liste du Candidate courant
- POST   /search-agents               → créer un SearchAgent
- PUT    /search-agents/{agent_id}    → modifier un SearchAgent
- DELETE /search-agents/{agent_id}    → supprimer
- POST   /search-agents/{agent_id}/run → lancer manuellement

**candidate-profile**
- GET  /candidates/me/profile         → lire le profil
- PUT  /candidates/me/profile         → mettre à jour
- POST /candidates/me/cv              → upload CV (multipart/form-data)
- DELETE /candidates/me/cv            → supprimer le CV

**billing**
- GET  /stripe/subscriptions/me       → subscription active du Candidate
- POST /stripe/checkout-session       → créer une session Stripe Checkout

**À NE PAS connecter maintenant**
- /api/v1/analyses/*  → sprint AI Analysis frontend (backend prêt, frontend plus tard)

---

### Template HTTP Adapter

```typescript
// src/infrastructure/search-agent/http-search-agent-repository.ts

import { apiClient } from '@/shared/api/client'
import type { SearchAgentRepository } from '@/domain/search-agent/search-agent-repository'
import type {
  SearchAgent,
  CreateSearchAgentPayload,
  UpdateSearchAgentPayload,
} from '@/domain/search-agent/SearchAgent'

export class HttpSearchAgentRepository implements SearchAgentRepository {

  async getMyAgents(): Promise<SearchAgent[]> {
    const { data } = await apiClient.get<SearchAgent[]>('/search-agents/me')
    return data
  }

  async create(payload: CreateSearchAgentPayload): Promise<SearchAgent> {
    const { data } = await apiClient.post<SearchAgent>('/search-agents', payload)
    return data
  }

  async update(agentId: string, payload: UpdateSearchAgentPayload): Promise<SearchAgent> {
    const { data } = await apiClient.put<SearchAgent>(
      `/search-agents/${agentId}`,
      payload
    )
    return data
  }

  async delete(agentId: string): Promise<void> {
    await apiClient.delete(`/search-agents/${agentId}`)
  }

  async run(agentId: string): Promise<void> {
    await apiClient.post(`/search-agents/${agentId}/run`)
  }
}
```

---

## Étape 5 — Gestion des erreurs

Toujours wrapper les appels Axios dans les use cases, jamais dans les composants.

```typescript
// Pattern standard dans les use cases
import { AxiosError } from 'axios'

try {
  return await this.repository.create(payload)
} catch (error) {
  if (error instanceof AxiosError) {
    switch (error.response?.status) {
      case 400:
        throw new ValidationError(error.response.data.detail)
      case 403:
        throw new PlanLimitError('Upgrade required')
      case 404:
        throw new NotFoundError()
      case 422:
        // Erreur Pydantic — detail est un tableau
        throw new ValidationError(
          error.response.data.detail
            .map((e: { msg: string }) => e.msg)
            .join(', ')
        )
      default:
        throw new UnexpectedError(error.message)
    }
  }
  throw error
}
```

Exceptions domain custom à créer dans :
  src/domain/common/errors.ts

---

## Étape 6 — Composition Root

Fichier : src/shared/api/composition-root.ts

```typescript
import { FakeSearchAgentRepository } from '@/infrastructure/search-agent/fake-search-agent-repository'
import { HttpSearchAgentRepository } from '@/infrastructure/search-agent/http-search-agent-repository'

const isTest = process.env.NODE_ENV === 'test'

export const searchAgentRepository = isTest
  ? new FakeSearchAgentRepository()
  : new HttpSearchAgentRepository()
```

---

## Étape 7 — Test de l'adapter HTTP

Fichier : src/infrastructure/$ARGUMENTS/http-$ARGUMENTS-repository.test.ts

Utiliser axios-mock-adapter pour simuler les réponses HTTP.
Ne pas mocker le comportement métier — tester uniquement le câblage HTTP.

```typescript
import MockAdapter from 'axios-mock-adapter'
import { apiClient } from '@/shared/api/client'
import { HttpSearchAgentRepository } from './http-search-agent-repository'

const mock = new MockAdapter(apiClient)
const repo = new HttpSearchAgentRepository()

afterEach(() => mock.reset())

describe('HttpSearchAgentRepository', () => {

  it('getMyAgents — retourne la liste depuis /search-agents/me', async () => {
    const fakeAgents = [{ id: '1', title: 'Dev Genève', is_active: true }]
    mock.onGet('/search-agents/me').reply(200, fakeAgents)

    const result = await repo.getMyAgents()

    expect(result).toEqual(fakeAgents)
  })

  it('create — envoie le payload et retourne le SearchAgent créé', async () => {
    const payload = { title: 'Dev Genève', keywords: ['Python'] }
    const created = { id: '2', ...payload, is_active: true }
    mock.onPost('/search-agents').reply(201, created)

    const result = await repo.create(payload)

    expect(result.id).toBe('2')
  })

  it('getMyAgents — 401 déclenche une redirection login', async () => {
    mock.onGet('/search-agents/me').reply(401)

    await expect(repo.getMyAgents()).rejects.toThrow()
  })

  it('create — 403 lance une PlanLimitError', async () => {
    mock.onPost('/search-agents').reply(403)

    await expect(repo.create({ title: 'test', keywords: [] }))
      .rejects.toThrow('Upgrade required')
  })
})
```

Installer la dépendance si absente :
  pnpm add -D axios-mock-adapter

---

## Checklist avant de considérer la connexion terminée

- [ ] Backend tourne et l'endpoint répond (curl testé)
- [ ] Types TypeScript alignés sur les schemas Pydantic backend
- [ ] HTTP Adapter implémente 100% du port repository
- [ ] Gestion des erreurs (400/401/403/404/422) dans le use case
- [ ] Exceptions domain custom dans src/domain/common/errors.ts
- [ ] Composition root switch fake ↔ http
- [ ] Tests axios-mock-adapter couvrent nominal + erreurs principales
- [ ] Le composant React ne connaît pas Axios (passe par le use case)
