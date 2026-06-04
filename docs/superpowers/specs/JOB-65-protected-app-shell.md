# JOB-65 — Protected App Shell Spec

## Résumé

Le shell `/app` devient une zone protégée compatible Next.js App Router. Un utilisateur non authentifié ne doit pas recevoir le contenu protégé, une session expirée doit revenir vers `/login` avec un message sobre, et la navigation app doit clarifier l'accès au profil et au SearchAgent.

## Périmètre

- Inclus: route guard middleware, guard client anti-flash, marker de session sans token, logout shell, navigation active, tests Vitest et Playwright.
- Exclus: branchement complet backend HTTP auth, RBAC avancé, persistance d'access token, refonte visuelle du dashboard.

## Architecture

- Domain: aucun nouveau modèle; conservation de `SessionStore`.
- Application: réutilisation des use cases `bootSession`, `getCurrentSession`, `logout`.
- Infrastructure: `BrowserSessionStore` persiste uniquement refresh/user en `sessionStorage` et ajoute un cookie marker sans token.
- Presentation: `RequireAuth` bloque le rendu pendant le boot et redirige avec `reason=session_expired` si une session stockée devient invalide.
- Shared: `session-marker` centralise le nom et la valeur du cookie marker pour middleware/tests.

## Décisions

- Le middleware ne lit jamais de token: il vérifie seulement `sovrum_session=present`.
- L'access token reste en mémoire module, jamais dans `sessionStorage`, cookie, DOM ou logs.
- Une absence de marker entraîne une redirection serveur vers `/login?next=...`.
- Un marker stale passe le middleware, mais `RequireAuth` affiche l'état de vérification et redirige sans afficher les enfants protégés.

## Critères D'acceptation

- Given un visiteur sans session, when il ouvre `/app`, then il est redirigé vers `/login?next=%2Fapp` sans voir le dashboard.
- Given une session expirée, when le boot échoue, then l'utilisateur est redirigé vers `/login` avec `reason=session_expired` et toast sobre.
- Given un utilisateur authentifié, when il ouvre `/app`, then il voit le shell, le profil et SearchAgent dans la navigation.
- Given une session stockée, when on inspecte DOM/storage, then aucun access token n'est exposé.

## Vérification

- `pnpm test src/middleware.test.ts src/infrastructure/auth/browser-session-store.test.ts src/presentation/auth/require-auth.test.tsx`
- `pnpm e2e`
- `pnpm lint`
- `pnpm typecheck`
