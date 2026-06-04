# JOB-65 Protected App Shell Implementation Plan

> Ticket Linear: `JOB-65` — Protected app shell: session, guards et navigation sécurisée.

**Goal:** Protéger réellement `/app` avec middleware + guard client, gérer session expirée/logout, et couvrir les parcours publics/protégés.

**Architecture:** Changement limité à auth presentation, middleware, session store, app shell, docs et tests. Aucun changement backend.

---

## Task 1: Session Marker Sans Token

**Files:**
- Create: `src/shared/auth/session-marker.ts`
- Modify: `src/infrastructure/auth/browser-session-store.ts`
- Modify: `src/infrastructure/auth/browser-session-store.test.ts`

- [x] Centraliser le nom/valeur du cookie marker.
- [x] Poser le marker à `saveSession`.
- [x] Supprimer le marker à `clearSession`.
- [x] Tester que l'access token n'est pas persisté.

## Task 2: Route Guard App Router

**Files:**
- Modify: `src/middleware.ts`
- Create: `src/middleware.test.ts`

- [x] Rediriger `/app/:path*` sans marker vers `/login?next=...`.
- [x] Laisser passer les routes publiques.
- [x] Ne jamais lire ou écrire de token côté middleware.

## Task 3: Guard Client Anti-Flash

**Files:**
- Modify: `src/presentation/auth/use-auth-session.ts`
- Modify: `src/presentation/auth/require-auth.tsx`
- Modify: `src/presentation/auth/require-auth.test.tsx`

- [x] Garder un écran de vérification pendant le boot.
- [x] Différencier absence de session et session expirée.
- [x] Rediriger avec `reason=session_expired` quand une session stockée devient invalide.

## Task 4: Navigation Et Logout

**Files:**
- Modify: `src/presentation/layouts/app-shell.tsx`
- Modify: `src/presentation/auth/auth-toast-banner.tsx`

- [x] Ajouter état actif sur Overview, Profil, SearchAgent.
- [x] Ajouter action de déconnexion locale-first.
- [x] Afficher un toast sobre après logout.

## Task 5: Playwright Coverage

**Files:**
- Modify: `tests/e2e/smoke.spec.ts`

- [x] Tester redirection `/app` sans session.
- [x] Tester accès `/app` avec marker + sessionStorage sans access token.
- [x] Tester navigation profil/SearchAgent et absence d'access token dans le DOM.

## Verification Results

- [x] `pnpm test src/middleware.test.ts src/infrastructure/auth/browser-session-store.test.ts src/presentation/auth/require-auth.test.tsx` — passed.
- [x] `pnpm lint` — passed.
- [x] `pnpm typecheck` — passed.
- [x] `pnpm e2e` — passed.
- [x] `pnpm build` — passed.
