---
description: Scaffold d'une feature frontend selon l'architecture hexagonale Sovrum
argument-hint: nom de la feature (ex: search-agent | candidate-profile | billing)
---

@../../UBIQUITOUS_LANGUAGE.md

Feature : $ARGUMENTS

---

## Architecture frontend Sovrum

```
src/
├── domain/<feature>/
│   ├── <Entity>.ts                  Interfaces TypeScript (types domaine)
│   └── <entity>-repository.ts       Port (interface)
├── application/<feature>/
│   └── <feature>-use-cases.ts       Use cases TypeScript
├── infrastructure/<feature>/
│   ├── fake-<feature>-repository.ts  Pour les tests (in-memory)
│   └── http-<feature>-repository.ts  Adapter HTTP réel
├── presentation/<feature>/
│   └── components/                   Composants React
└── shared/api/
└── composition-root.ts           Switch fake/http selon env
```