# JOB-63 Design System v0 Implementation Plan

> Ticket Linear: `JOB-63` — Design system v0: tokens, composants et Storybook.

**Goal:** Stabiliser les tokens Sovrum et les composants UI de base avec des stories utiles et une vérification Storybook.

**Architecture:** Changement limité à `src/shared/ui`, `src/app/globals.css`, `tailwind.config.ts`, Storybook et documentation. Aucun changement domain/application/infrastructure.

**Tech Stack:** Next.js, React 19, TypeScript strict, Tailwind CSS, Storybook 8, Vitest.

---

## Task 1: Tokens Foundation

**Files:**
- Modify: `src/app/globals.css`
- Modify: `tailwind.config.ts`

- [x] Ajouter variables CSS pour radius, spacing, focus ring et shadow.
- [x] Mapper ces variables dans Tailwind (`borderRadius`, `spacing`, `boxShadow`, `ringColor`).
- [x] Garder les couleurs existantes pour éviter une régression visuelle.

## Task 2: Component Hardening

**Files:**
- Modify: `src/shared/ui/button.tsx`
- Modify: `src/shared/ui/card.tsx`
- Modify: `src/shared/ui/input.tsx`
- Modify: `src/shared/ui/badge.tsx`
- Modify: `src/shared/ui/status-chip.tsx`

- [x] Ajouter état loading au `Button` sans casser `asChild`.
- [x] Renforcer disabled/focus/error sur `Button` et `Input`.
- [x] Ajouter variants/tokens aux surfaces `Card`, `Badge`, `StatusChip`.
- [x] Préserver les props existantes utilisées par les pages.

## Task 3: Stories Storybook

**Files:**
- Modify/Create: `src/shared/ui/*.stories.tsx`

- [x] Chaque composant de base a au moins une story.
- [x] Ajouter stories de variants et états: disabled, loading, error, focus-ready.
- [x] Montrer des exemples Sovrum réalistes sans claims non livrés.

## Task 4: Tests Et Vérification

**Files:**
- Modify/Create: `src/shared/ui/*.test.tsx`

- [x] Tester loading/disabled `Button`.
- [x] Tester association erreur `Input`.
- [x] Tester rendu `Badge`/`StatusChip`.
- [x] Exécuter `pnpm test src/shared/ui`, `pnpm typecheck`, `pnpm build-storybook`.

## Verification Results

- `pnpm test src/shared/ui` — passed.
- `pnpm typecheck` — passed.
- `pnpm build` — passed.
- `pnpm build-storybook` — passed.
- `pnpm lint` — passed.
