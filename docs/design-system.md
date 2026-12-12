# CollabOS design system

CollabOS uses a quiet operations-desk visual language: deep ink establishes trust, a cool off-white canvas keeps data readable, and violet is reserved for primary actions and focus. The system favors hierarchy, rhythm, and clear state communication over decorative gradients or dense card grids.

## Tokens

Tokens live in `src/app/globals.css` in three layers:

1. Primitive values: raw color, spacing, type, radius, shadow, and motion values.
2. Semantic values: background, surface, foreground, action, success, warning, and danger aliases.
3. Component values: button, input, and card defaults.

Existing aliases such as `--canvas`, `--ink`, and `--violet` remain available while feature pages migrate to semantic names.

## Core visual rules

- Use `bg-canvas` for page backgrounds and `bg-white` for focused surfaces.
- Use `text-ink` for primary content and `text-muted` for supporting content.
- Use violet for actions, selection, progress, and focus—not decoration.
- Use success, warning, and danger semantic colors for state communication.
- Prefer `rounded-md` for controls and `rounded-lg` for larger surfaces.
- Use `shadow-xs` for controls and `shadow-sm` for cards; reserve `shadow-panel` for elevated workspace panels.
- Keep body copy around 60–80 characters per line and use sentence case.
- Preserve visible keyboard focus and respect `prefers-reduced-motion`.

## Shared components

Reusable primitives are in `src/components/ui`:

- `Button`
- `Input`
- `Textarea`
- `Select`
- `Card` and card sections
- `Badge` and `StatusPill`
- `Table` primitives
- `Tabs`
- `DropdownMenu`
- `Dialog`
- `Toast`
- `Skeleton`
- `EmptyState`
- `ErrorState`
- `Pagination`
- `Tooltip`
- `PageHeader`

Feature pages should compose these primitives instead of adding local variants. New visual states should first be added to the semantic token layer, then exposed through a component variant.
