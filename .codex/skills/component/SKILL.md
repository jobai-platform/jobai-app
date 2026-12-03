---
name: component
description: Créer un composant React Sovrum avec story Storybook, états accessibles et tests Vitest.
metadata:
  source: "frontend-app/.claude/commands/component.md"
  migratedFrom: "claude"
  kind: "command"
---

# Composant Sovrum

Codex port of Claude command `frontend-app/.claude/commands/component.md`.

Invocation: `/component [arguments]`.

Codex adaptation rules:
- Treat `$ARGUMENTS`, `$1`, `$2`, etc. as the user's supplied arguments or request text.
- Treat Claude `@path` references as files to read from the current repo or workspace; if the exact relative path does not resolve, locate the nearest matching file before proceeding.
- Execute shell examples only when they are relevant to the user's current request and safe under the active Codex approval policy.
- Keep outputs, reports, and generated files in the paths requested below unless the user directs otherwise.

---

Lire `../../../../UBIQUITOUS_LANGUAGE.md`, `AGENTS.md`, les primitives de `src/shared/ui/` et les tokens réellement définis dans le projet avant de choisir une implémentation.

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

Règles supplémentaires :
- Aucun appel Axios, fetch ou Ollama dans le composant ; utiliser un hook ou un use case.
- Réutiliser les primitives existantes et respecter le focus clavier, les labels et les messages d'état.
- Utiliser `Sovrum` dans le copy visible.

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
