# JOB-114 — QA Sprint 1 Spec frontend

**Feature :** `users-auth` register/login email + LinkedIn OAuth
**Ticket frontend Atlas :** [JOB-145](https://linear.app/jobai-platform/issue/JOB-145/frontendusers-auth-integrer-registerlogin-email-linkedin-oauth)
**Contrat backend Forge :** [JOB-144](https://linear.app/jobai-platform/issue/JOB-144/backendusers-auth-implementer-registerlogin-email-linkedin-oauth)
**Spec produit :** [`specs/users-auth/auth-frontend.md`](../../../../specs/users-auth/auth-frontend.md)
**Documentation QA globale :** [`docs/qa/users-auth-linkedin.md`](../../../../docs/qa/users-auth-linkedin.md)

## Résumé

JOB-114 est la spec de vérification frontend du périmètre livré par JOB-145. Elle transforme la DoD Sprint 1 en suite reproductible pour Atlas et fournit à QA les preuves attendues côté navigateur. Les tests backend, la recette staging et le Go/No-Go global restent décrits dans la documentation QA globale.

## Périmètre

- Inclus: matrice EC/GP, tests Vitest pour use cases/adapters/components, tests Playwright GP1-GP5/EC clés, grep manuel PII/auth, commandes DoD.
- Exclus: tests backend réels, staging CORS automatisé, Miro automation, Sentry runtime réel.

## Contrat de livraison Atlas

JOB-145 est considéré techniquement couvert lorsque les éléments suivants sont présents :

- les pages `/login`, `/register` et `/auth/linkedin/callback` sont branchées sur le contrat de JOB-144 ;
- les réponses `401`, `409 email_already_used` et les erreurs provider sont mappées vers une UX générique ;
- le `state` OAuth est stocké avant redirect, vérifié avant callback puis purgé ;
- l’access token reste en mémoire et `refresh_token` n’est jamais lisible via JavaScript ;
- les tests unitaires, composants et Playwright listés ci-dessous passent sur Chromium et WebKit.

## Scénarios frontend

| ID | Vérification | Attendu |
|---|---|---|
| FE-01 | Register email valide | Toast Freemium puis `/app` |
| FE-02 | Login email valide | Session hydratée puis `/app` |
| FE-03 | LinkedIn depuis login/register | Redirect provider avec `state` opaque |
| FE-04 | Callback LinkedIn nominal | Session créée, cookie refresh inaccessible au JS |
| FE-05 | Collision email LinkedIn | `409` mappé vers `/login?reason=email_already_used` |
| FE-06 | State absent ou différent | Aucun POST callback, state purgé, retour login |
| FE-07 | Provider denied/401 | Message générique, aucun secret exposé |
| FE-08 | Route protégée | `next` limité à `/app` et retour après login |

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
