---
name: component
description: Create a Sovrum component with states, Storybook story, and Vitest test. Use when the user invokes /component or asks for a reusable UI component.
---

# Component Workflow

Build production-grade Sovrum components using existing UI primitives and Tailwind conventions.

## Required Output

- Component TypeScript with strict props.
- Useful states: loading, error, empty, success when applicable.
- Accessibility basics: semantic controls, labels, visible focus.
- Vitest/Testing Library coverage for render and primary interaction.
- Storybook story when Storybook patterns exist for the component type.

## Placement

- Generic primitive: `src/shared/ui`.
- Product/domain component: `src/presentation/<domain>`.

## Design Rules

- Use `Sovrum` copy where visible.
- Keep the interface calm, technical, high-trust.
- Avoid generic SaaS gradients and mass auto-apply wording.
