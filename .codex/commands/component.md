---
description: "Créer un composant Sovrum avec sa Storybook story et son test Vitest"
argument-hint: "nom du composant PascalCase (ex: JobPostingCard | SearchAgentForm | SkillMatchMeter)"
metadata:
  source: "frontend-app/.claude/commands/component.md"
  migratedFrom: "claude"
---

# /component

Codex port of `frontend-app/.claude/commands/component.md`.

Argument handling: `$ARGUMENTS` and `$1`, `$2`, etc. refer to the user's supplied command arguments.
Claude `@path` references mean: read the corresponding file from this workspace before acting.

---

@../../UBIQUITOUS_LANGUAGE.md

Composant : $ARGUMENTS

---

## Design System Sovrum — Tokens CSS

```css
--color-primary:      #0037ff;
--color-primary-deep: #001ecf;
--color-ink:          #080808;
--color-surface-dark: #0d0d0f;
--color-surface-light:#f8f8ef;
--color-success:      #35c975;
--color-warning:      #f5b544;
--color-danger:       #ef4c4c;
```

Brand feeling : calme, souverain, technique, high-trust, précis.
Inspiration : Terac — bleu intense, grille technique, cards sobres.

À éviter absolument :
- Gradients SaaS génériques
- Copy "magie de l'IA" ou "révolutionnaire"
- Wording mass auto-apply

---

## À générer

### 1. Composant TypeScript

Emplacement :
- Composant UI générique → src/shared/ui/$ARGUMENTS.tsx
- Composant métier      → src/presentation/<domain>/components/$ARGUMENTS.tsx

Contenu obligatoire :
- Props TypeScript strictes (interface Props)
- État loading / error / empty / success
- Accessibilité WCAG 2.1 AA (aria-labels, focus visible)
- Utilise les tokens CSS variables (pas de couleurs hardcodées)

### 2. Story Storybook ($ARGUMENTS.stories.tsx)

- Default (état nominal)
- Loading
- Error
- Empty (si le composant affiche une liste)

### 3. Test Vitest ($ARGUMENTS.test.tsx)

- Render nominal sans crash
- État loading affiché correctement
- État error affiché correctement
- Interaction principale (si bouton ou formulaire)
