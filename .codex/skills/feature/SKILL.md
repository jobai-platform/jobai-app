---
name: feature
description: "Scaffold d'une feature frontend selon l'architecture hexagonale Sovrum Use when the user invokes /feature or asks for this workflow."
metadata:
  source: "frontend-app/.claude/commands/feature.md"
  migratedFrom: "claude"
  kind: "command"
---

# Feature

Codex port of Claude command `frontend-app/.claude/commands/feature.md`.

Invocation: `/feature [arguments]`.

Codex adaptation rules:
- Treat `$ARGUMENTS`, `$1`, `$2`, etc. as the user's supplied arguments or request text.
- Treat Claude `@path` references as files to read from the current repo or workspace; if the exact relative path does not resolve, locate the nearest matching file before proceeding.
- Execute shell examples only when they are relevant to the user's current request and safe under the active Codex approval policy.
- Keep outputs, reports, and generated files in the paths requested below unless the user directs otherwise.

---

@../../UBIQUITOUS_LANGUAGE.md

Feature : $ARGUMENTS

---

## Architecture Frontend — Clean Architecture Sovrum

```
src/
├── entities/                        COUCHE 1 — Entités
│   └── <domain>/
│       ├── <Entity>.ts              Types métier purs (interfaces TypeScript)
│       └── errors.ts                Erreurs domain custom
├── use-cases/                       COUCHE 2 — Use Cases
│   └── <domain>/
│       ├── <action>-use-case.ts     Un fichier par use case
│       └── <action>-use-case.test.ts
├── interfaces/                      COUCHE 3 — Ports (interfaces)
│   └── repositories/
│       └── <domain>-repository.ts  Interface repository (contrat)
├── frameworks/                      COUCHE 4 — Frameworks & Drivers
│   ├── http/
│   │   └── <domain>/
│   │       ├── http-<domain>-repository.ts   Adapter Axios → implémente le port
│   │       └── http-<domain>-repository.test.ts
│   ├── store/
│   │   └── <domain>/
│   │       └── fake-<domain>-repository.ts   Fake in-memory pour les tests
│   └── ui/
│       └── <domain>/
│           ├── components/          Composants React de cette feature
│           └── hooks/
│               └── use-<domain>.ts  Hook TanStack Query
└── shared/
├── api/
│   ├── client.ts                Axios instance (JWT interceptor)
│   └── composition-root.ts      Switch fake ↔ http selon env
└── errors.ts                    Erreurs communes (NetworkError, etc.)
```

---

## Règles Clean Architecture Frontend Sovrum

### Règle de dépendance (sens unique, jamais l'inverse)
frameworks/ → interfaces/ → use-cases/ → entities/

- `entities/` ne connaît rien d'autre
- `use-cases/` connaît `entities/` et `interfaces/` — jamais React, jamais Axios
- `interfaces/` définit les contrats — jamais d'implémentation
- `frameworks/` implémente les contrats — React, Axios, Next.js vivent ici

### Règles de contenu

**entities/** (COUCHE 1)
- TypeScript pur — zéro import React, zéro import Axios
- Interfaces et types uniquement (pas de classes avec logique)
- Noms alignés sur UBIQUITOUS_LANGUAGE.md (Candidate, SearchAgent, etc.)

**use-cases/** (COUCHE 2)
- Zéro import React
- Zéro import Axios / fetch
- Reçoit les repositories via injection (constructeur ou paramètre)
- Testable avec un fake repository sans monter un composant

**interfaces/** (COUCHE 3)
- Interfaces TypeScript uniquement (pas d'implémentation)
- Un fichier = un port repository ou gateway

**frameworks/** (COUCHE 4)
- React, Next.js, Axios, TanStack Query vivent ici
- Les composants React appellent les hooks
- Les hooks appellent les use cases
- Les use cases reçoivent les repositories via composition-root

---

## À générer pour $ARGUMENTS

### 1. entities/<domain>/<Entity>.ts — Types métier

```typescript
// entities/search-agent/SearchAgent.ts
export interface SearchAgent {
  id: string
  candidateId: string
  title: string
  keywords: string[]
  location: string | null
  remoteOnly: boolean
  salaryMin: number | null
  easyApplyOnly: boolean
  isActive: boolean
  createdAt: string
}

export interface CreateSearchAgentInput {
  title: string
  keywords: string[]
  location?: string
  remoteOnly?: boolean
  salaryMin?: number
  easyApplyOnly?: boolean
}
```

### 2. interfaces/repositories/<domain>-repository.ts — Port

```typescript
// interfaces/repositories/search-agent-repository.ts
import type { SearchAgent, CreateSearchAgentInput } from '@/entities/search-agent/SearchAgent'

export interface SearchAgentRepository {
  getMyAgents(): Promise<SearchAgent[]>
  create(input: CreateSearchAgentInput): Promise<SearchAgent>
  update(id: string, input: Partial<CreateSearchAgentInput>): Promise<SearchAgent>
  delete(id: string): Promise<void>
  run(id: string): Promise<void>
}
```

### 3. use-cases/<domain>/<action>-use-case.ts — Use Case

Un fichier par use case. Injecte le repository via paramètre.

```typescript
// use-cases/search-agent/create-search-agent-use-case.ts
import type { SearchAgentRepository } from '@/interfaces/repositories/search-agent-repository'
import type { CreateSearchAgentInput, SearchAgent } from '@/entities/search-agent/SearchAgent'
import { PlanLimitError, ValidationError } from '@/entities/search-agent/errors'

export async function createSearchAgentUseCase(
  repository: SearchAgentRepository,
  input: CreateSearchAgentInput
): Promise<SearchAgent> {
  if (!input.title.trim()) {
    throw new ValidationError('Le titre est requis')
  }
  if (input.keywords.length === 0) {
    throw new ValidationError('Au moins un mot-clé est requis')
  }

  return repository.create(input)
}
```

### 4. use-cases/<domain>/<action>-use-case.test.ts — Test use case

Aucun React, aucun Axios. Uniquement le fake repository.

```typescript
// use-cases/search-agent/create-search-agent-use-case.test.ts
import { describe, it, expect } from 'vitest'
import { createSearchAgentUseCase } from './create-search-agent-use-case'
import { FakeSearchAgentRepository } from '@/frameworks/store/search-agent/fake-search-agent-repository'

describe('createSearchAgentUseCase', () => {

  it('crée un SearchAgent avec des données valides', async () => {
    const repo = new FakeSearchAgentRepository()
    const input = { title: 'Dev Python Genève', keywords: ['Python', 'FastAPI'] }

    const result = await createSearchAgentUseCase(repo, input)

    expect(result.id).toBeDefined()
    expect(result.title).toBe('Dev Python Genève')
    expect(result.isActive).toBe(true)
  })

  it('lève ValidationError si le titre est vide', async () => {
    const repo = new FakeSearchAgentRepository()

    await expect(
      createSearchAgentUseCase(repo, { title: '', keywords: ['Python'] })
    ).rejects.toThrow('Le titre est requis')
  })

  it('lève ValidationError si aucun mot-clé', async () => {
    const repo = new FakeSearchAgentRepository()

    await expect(
      createSearchAgentUseCase(repo, { title: 'Dev', keywords: [] })
    ).rejects.toThrow('Au moins un mot-clé est requis')
  })
})
```

### 5. frameworks/store/<domain>/fake-<domain>-repository.ts — Fake

```typescript
// frameworks/store/search-agent/fake-search-agent-repository.ts
import type { SearchAgentRepository } from '@/interfaces/repositories/search-agent-repository'
import type { SearchAgent, CreateSearchAgentInput } from '@/entities/search-agent/SearchAgent'

export class FakeSearchAgentRepository implements SearchAgentRepository {
  private agents: SearchAgent[] = []
  private nextId = 1

  async getMyAgents(): Promise<SearchAgent[]> {
    return this.agents
  }

  async create(input: CreateSearchAgentInput): Promise<SearchAgent> {
    const agent: SearchAgent = {
      id: String(this.nextId++),
      candidateId: 'fake-candidate-id',
      title: input.title,
      keywords: input.keywords,
      location: input.location ?? null,
      remoteOnly: input.remoteOnly ?? false,
      salaryMin: input.salaryMin ?? null,
      easyApplyOnly: input.easyApplyOnly ?? false,
      isActive: true,
      createdAt: new Date().toISOString(),
    }
    this.agents.push(agent)
    return agent
  }

  async update(id: string, input: Partial<CreateSearchAgentInput>): Promise<SearchAgent> {
    const idx = this.agents.findIndex(a => a.id === id)
    if (idx === -1) throw new Error(`SearchAgent ${id} not found`)
    this.agents[idx] = { ...this.agents[idx], ...input }
    return this.agents[idx]
  }

  async delete(id: string): Promise<void> {
    this.agents = this.agents.filter(a => a.id !== id)
  }

  async run(id: string): Promise<void> {
    // no-op dans le fake
  }
}
```

### 6. frameworks/http/<domain>/http-<domain>-repository.ts — Adapter HTTP

Voir /connect-api pour le détail complet.
Implémente le port interfaces/repositories/<domain>-repository.ts via Axios.

### 7. frameworks/ui/<domain>/hooks/use-<domain>.ts — Hook TanStack Query

```typescript
// frameworks/ui/search-agent/hooks/use-search-agent.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createSearchAgentUseCase } from '@/use-cases/search-agent/create-search-agent-use-case'
import { searchAgentRepository } from '@/shared/api/composition-root'
import type { CreateSearchAgentInput } from '@/entities/search-agent/SearchAgent'

export function useSearchAgents() {
  return useQuery({
    queryKey: ['search-agents'],
    queryFn: () => searchAgentRepository.getMyAgents(),
  })
}

export function useCreateSearchAgent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateSearchAgentInput) =>
      createSearchAgentUseCase(searchAgentRepository, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['search-agents'] }),
  })
}
```

### 8. shared/api/composition-root.ts — Injection

```typescript
// shared/api/composition-root.ts
import { FakeSearchAgentRepository } from '@/frameworks/store/search-agent/fake-search-agent-repository'
import { HttpSearchAgentRepository } from '@/frameworks/http/search-agent/http-search-agent-repository'

const isTest = process.env.NODE_ENV === 'test'

export const searchAgentRepository = isTest
  ? new FakeSearchAgentRepository()
  : new HttpSearchAgentRepository()
```

---

## Checklist avant de considérer le scaffold terminé

- [ ] entities/ — types purs, zéro import externe
- [ ] interfaces/ — port défini, pas d'implémentation
- [ ] use-cases/ — zéro React, zéro Axios, testable avec fake
- [ ] frameworks/store/ — fake in-memory implémente le port
- [ ] frameworks/http/ — adapter Axios implémente le port
- [ ] frameworks/ui/hooks/ — hook TanStack Query appelle le use case
- [ ] composition-root — switch fake ↔ http
- [ ] Tests use cases passent sans monter de composant

- `entities/` ne connaît rien d'autre
- `use-cases/` connaît `entities/` et `interfaces/` — jamais React, jamais Axios
- `interfaces/` définit les contrats — jamais d'implémentation
- `frameworks/` implémente les contrats — React, Axios, Next.js vivent ici

### Règles de contenu

**entities/** (COUCHE 1)
- TypeScript pur — zéro import React, zéro import Axios
- Interfaces et types uniquement (pas de classes avec logique)
- Noms alignés sur UBIQUITOUS_LANGUAGE.md (Candidate, SearchAgent, etc.)

**use-cases/** (COUCHE 2)
- Zéro import React
- Zéro import Axios / fetch
- Reçoit les repositories via injection (constructeur ou paramètre)
- Testable avec un fake repository sans monter un composant

**interfaces/** (COUCHE 3)
- Interfaces TypeScript uniquement (pas d'implémentation)
- Un fichier = un port repository ou gateway

**frameworks/** (COUCHE 4)
- React, Next.js, Axios, TanStack Query vivent ici
- Les composants React appellent les hooks
- Les hooks appellent les use cases
- Les use cases reçoivent les repositories via composition-root

---

## À générer pour $ARGUMENTS

### 1. entities/<domain>/<Entity>.ts — Types métier

```typescript
// entities/search-agent/SearchAgent.ts
export interface SearchAgent {
  id: string
  candidateId: string
  title: string
  keywords: string[]
  location: string | null
  remoteOnly: boolean
  salaryMin: number | null
  easyApplyOnly: boolean
  isActive: boolean
  createdAt: string
}

export interface CreateSearchAgentInput {
  title: string
  keywords: string[]
  location?: string
  remoteOnly?: boolean
  salaryMin?: number
  easyApplyOnly?: boolean
}
```

### 2. interfaces/repositories/<domain>-repository.ts — Port

```typescript
// interfaces/repositories/search-agent-repository.ts
import type { SearchAgent, CreateSearchAgentInput } from '@/entities/search-agent/SearchAgent'

export interface SearchAgentRepository {
  getMyAgents(): Promise<SearchAgent[]>
  create(input: CreateSearchAgentInput): Promise<SearchAgent>
  update(id: string, input: Partial<CreateSearchAgentInput>): Promise<SearchAgent>
  delete(id: string): Promise<void>
  run(id: string): Promise<void>
}
```

### 3. use-cases/<domain>/<action>-use-case.ts — Use Case

Un fichier par use case. Injecte le repository via paramètre.

```typescript
// use-cases/search-agent/create-search-agent-use-case.ts
import type { SearchAgentRepository } from '@/interfaces/repositories/search-agent-repository'
import type { CreateSearchAgentInput, SearchAgent } from '@/entities/search-agent/SearchAgent'
import { PlanLimitError, ValidationError } from '@/entities/search-agent/errors'

export async function createSearchAgentUseCase(
  repository: SearchAgentRepository,
  input: CreateSearchAgentInput
): Promise<SearchAgent> {
  if (!input.title.trim()) {
    throw new ValidationError('Le titre est requis')
  }
  if (input.keywords.length === 0) {
    throw new ValidationError('Au moins un mot-clé est requis')
  }

  return repository.create(input)
}
```

### 4. use-cases/<domain>/<action>-use-case.test.ts — Test use case

Aucun React, aucun Axios. Uniquement le fake repository.

```typescript
// use-cases/search-agent/create-search-agent-use-case.test.ts
import { describe, it, expect } from 'vitest'
import { createSearchAgentUseCase } from './create-search-agent-use-case'
import { FakeSearchAgentRepository } from '@/frameworks/store/search-agent/fake-search-agent-repository'

describe('createSearchAgentUseCase', () => {

  it('crée un SearchAgent avec des données valides', async () => {
    const repo = new FakeSearchAgentRepository()
    const input = { title: 'Dev Python Genève', keywords: ['Python', 'FastAPI'] }

    const result = await createSearchAgentUseCase(repo, input)

    expect(result.id).toBeDefined()
    expect(result.title).toBe('Dev Python Genève')
    expect(result.isActive).toBe(true)
  })

  it('lève ValidationError si le titre est vide', async () => {
    const repo = new FakeSearchAgentRepository()

    await expect(
      createSearchAgentUseCase(repo, { title: '', keywords: ['Python'] })
    ).rejects.toThrow('Le titre est requis')
  })

  it('lève ValidationError si aucun mot-clé', async () => {
    const repo = new FakeSearchAgentRepository()

    await expect(
      createSearchAgentUseCase(repo, { title: 'Dev', keywords: [] })
    ).rejects.toThrow('Au moins un mot-clé est requis')
  })
})
```

### 5. frameworks/store/<domain>/fake-<domain>-repository.ts — Fake

```typescript
// frameworks/store/search-agent/fake-search-agent-repository.ts
import type { SearchAgentRepository } from '@/interfaces/repositories/search-agent-repository'
import type { SearchAgent, CreateSearchAgentInput } from '@/entities/search-agent/SearchAgent'

export class FakeSearchAgentRepository implements SearchAgentRepository {
  private agents: SearchAgent[] = []
  private nextId = 1

  async getMyAgents(): Promise<SearchAgent[]> {
    return this.agents
  }

  async create(input: CreateSearchAgentInput): Promise<SearchAgent> {
    const agent: SearchAgent = {
      id: String(this.nextId++),
      candidateId: 'fake-candidate-id',
      title: input.title,
      keywords: input.keywords,
      location: input.location ?? null,
      remoteOnly: input.remoteOnly ?? false,
      salaryMin: input.salaryMin ?? null,
      easyApplyOnly: input.easyApplyOnly ?? false,
      isActive: true,
      createdAt: new Date().toISOString(),
    }
    this.agents.push(agent)
    return agent
  }

  async update(id: string, input: Partial<CreateSearchAgentInput>): Promise<SearchAgent> {
    const idx = this.agents.findIndex(a => a.id === id)
    if (idx === -1) throw new Error(`SearchAgent ${id} not found`)
    this.agents[idx] = { ...this.agents[idx], ...input }
    return this.agents[idx]
  }

  async delete(id: string): Promise<void> {
    this.agents = this.agents.filter(a => a.id !== id)
  }

  async run(id: string): Promise<void> {
    // no-op dans le fake
  }
}
```

### 6. frameworks/http/<domain>/http-<domain>-repository.ts — Adapter HTTP

Voir /connect-api pour le détail complet.
Implémente le port interfaces/repositories/<domain>-repository.ts via Axios.

### 7. frameworks/ui/<domain>/hooks/use-<domain>.ts — Hook TanStack Query

```typescript
// frameworks/ui/search-agent/hooks/use-search-agent.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createSearchAgentUseCase } from '@/use-cases/search-agent/create-search-agent-use-case'
import { searchAgentRepository } from '@/shared/api/composition-root'
import type { CreateSearchAgentInput } from '@/entities/search-agent/SearchAgent'

export function useSearchAgents() {
  return useQuery({
    queryKey: ['search-agents'],
    queryFn: () => searchAgentRepository.getMyAgents(),
  })
}

export function useCreateSearchAgent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateSearchAgentInput) =>
      createSearchAgentUseCase(searchAgentRepository, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['search-agents'] }),
  })
}
```

### 8. shared/api/composition-root.ts — Injection

```typescript
// shared/api/composition-root.ts
import { FakeSearchAgentRepository } from '@/frameworks/store/search-agent/fake-search-agent-repository'
import { HttpSearchAgentRepository } from '@/frameworks/http/search-agent/http-search-agent-repository'

const isTest = process.env.NODE_ENV === 'test'

export const searchAgentRepository = isTest
  ? new FakeSearchAgentRepository()
  : new HttpSearchAgentRepository()
```

---

## Checklist avant de considérer le scaffold terminé

- [ ] entities/ — types purs, zéro import externe
- [ ] interfaces/ — port défini, pas d'implémentation
- [ ] use-cases/ — zéro React, zéro Axios, testable avec fake
- [ ] frameworks/store/ — fake in-memory implémente le port
- [ ] frameworks/http/ — adapter Axios implémente le port
- [ ] frameworks/ui/hooks/ — hook TanStack Query appelle le use case
- [ ] composition-root — switch fake ↔ http
- [ ] Tests use cases passent sans monter de composant
