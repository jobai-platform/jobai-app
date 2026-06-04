# JOB-114 — QA Sprint 1 Spec

## Résumé

JOB-114 est un ticket QA transversal qui transforme la DoD Sprint 1 en suite de vérification reproductible. Le périmètre principal couvre les use cases auth, les adapters Axios, les composants auth avec Testing Library et les golden paths Playwright sur Chromium/WebKit.

## Périmètre

- Inclus: matrice EC/GP, tests Vitest pour use cases/adapters/components, tests Playwright GP1-GP5/EC clés, grep manuel PII/auth, commandes DoD.
- Exclus: tests backend réels, staging CORS automatisé, Miro automation, Sentry runtime réel.

## Matrice De Couverture

### Bloquants

- EC1: couvert par `HttpAuthRepository` axios-mock, 5 × 401 simultanés → 1 refresh.
- EC2: couvert par Testing Library LinkedIn callback, mismatch CSRF bloque avant callback.
- EC3: ajouté en Playwright, `document.cookie` ne contient pas `refresh_token`.
- EC4: couvert par axios-mock `HttpAuthRepository`, logout local puis 401 protégé → session expirée stricte sans refresh silencieux.
- EC5: couvert par axios-mock `HttpAuthRepository`, payload invalid password → message générique non révélateur.
- EC6: couvert par unit `safeNextRedirect`, open redirect tombe sur `/app`.
- EC9: couvert par Testing Library LinkedIn collision 409.
- EC10: couvert par BroadcastChannel unit + listener tests.
- EC11: couvert par RequireAuth + AuthToastBanner session expired.
- EC12: ajouté via projet Playwright `webkit` dans config et exécuté sur GP1-GP5.

### Importants

- EC13-EC22: couverts par les tests existants autour validation Zod/form, submit/loading, Strict Mode boot, toast reasons, LinkedIn denied, `redirect_uri` env et logout offline. Les cas IDN, max chars et timeout réseau restent candidats QA Sprint 2 si on veut une granularité exhaustive.

### Golden Paths

- GP1: Register → toast Freemium → `/app`, avec absence `refresh_token` dans `document.cookie`.
- GP2: Login → `/app`.
- GP3: Logout → `/login` via shell.
- GP4: `/app/profile` non-auth → login next → retour après login.
- GP5: LinkedIn OAuth happy path via callback fixture, toast Freemium pour nouvel utilisateur.

## Qualité

- Aucun access token attendu en DOM ou cookies.
- Aucun `console.log` auth ne doit exposer PII/token. Seul `console.warn` restant: mismatch CSRF LinkedIn, sans PII.
- Auth pages: `/login` et `/register` à 150 kB First Load JS, sous le seuil DoD 200 kB.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm e2e`, `pnpm test:e2e`, `pnpm build` passent localement.
