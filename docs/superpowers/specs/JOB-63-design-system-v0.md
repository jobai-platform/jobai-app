# JOB-63 — Design System v0 Spec

## Résumé

Le Design System v0 stabilise les fondations visuelles Sovrum: tokens CSS/Tailwind, primitives UI de base et stories Storybook. La direction visuelle reste Swiss sovereign AI: bleu intense, grille technique, sobriété enterprise et états d'interaction très lisibles.

## Périmètre

- Inclus: tokens `color`, `spacing`, `radius`, `focus ring`, `shadow`; composants `Button`, `Card`, `Input`, `Badge`, `StatusChip`; stories Storybook par composant; tests d'états essentiels.
- Exclus: refonte marketing globale, nouveaux composants complexes, intégration backend, claims de certification ou métriques non livrées.

## Architecture

- Domain: aucun changement.
- Application: aucun changement.
- Infrastructure: aucun changement.
- Presentation: usages existants conservés; les composants restent consommables par les pages actuelles.
- Shared: source de vérité dans `src/app/globals.css`, `tailwind.config.ts` et `src/shared/ui/*`.

## Principes UI

- Mobile-first: hauteurs de contrôle tactiles, texte input à `16px` par défaut, layouts Storybook responsives.
- Accessibilité: focus visible, `aria-invalid`, `aria-describedby`, `aria-busy`, contrastes forts sur les tons status.
- Tokens-first: classes Tailwind adossées aux CSS variables; valeurs arbitraires limitées aux cas justifiés.
- Sobriété: surfaces calmes, ombres profondes mais discrètes, états hover/focus sans animation excessive.

## Critères D'acceptation

- Given une primitive UI de base, when elle est ouverte dans Storybook, then elle expose ses variants et états principaux.
- Given un bouton en loading, when il est rendu, then il est désactivé et annonce un état busy.
- Given un champ avec erreur, when il est rendu, then l'erreur est liée au champ et le style utilise le token danger.
- Given un badge ou status chip, when son ton change, then les couleurs restent tokenisées et lisibles.
- Given la commande `pnpm build-storybook`, when elle est lancée, then le build Storybook passe.

## Vérification

- `pnpm test src/shared/ui`
- `pnpm typecheck`
- `pnpm build-storybook`

