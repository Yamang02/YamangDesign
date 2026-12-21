---
name: react-stack
description: Use when building or reviewing React UI components, hooks, layer placement (for example FSD), state ownership, accessibility, or Testing Library test shape. Extends typescript-stack; does not select verification lanes or authorize completion.
---

# React Stack

Apply `typescript-stack` as the foundation and own React-specific choices. The project's frontend architecture and conventions (Dev SSOT) govern layer names, state libraries, and placement.

## Naming and placement

- Component and component file: `PascalCase` / `PascalCase.tsx`, matching the project's frontend conventions.
- Hooks: `usePurpose`; non-component hook modules follow the existing local filename convention.
- Props: `{Name}Props`; event props `onSelect`; local handlers `handleSelect`.
- Place code by the project's layer responsibility (for example FSD). Do not move code to a shared layer merely because two callers exist; require a stable shared meaning.

## Components and hooks

- Keep presentational components props-in/UI-out; move orchestration to hooks or the owning feature/page.
- Use Effects to synchronize with systems outside React, such as browser APIs, subscriptions, or imperative widgets. When logic involves only React props/state, express it as render-time derivation or in the state transition that owns the change, not as an Effect.
- Call hooks only at the top level and keep effect dependencies complete.
- Split effects by responsibility instead of suppressing dependency rules.
- Define components at module scope, not inside render.
- Do not mutate props.
- Prefer native elements and the project's established UI library mechanics over custom re-implementations.

## State ownership

- Server data: the project's established server-state owner (for example TanStack Query); avoid duplicate global copies.
- Local interaction state: component/hook unless multiple distant owners require a store.
- Shareable navigation/filter state: URL or the existing navigation contract.
- Invalidate/refetch after mutations; optimistic updates require rollback.

## Accessibility

- Prefer semantic elements and native buttons/links.
- Give images correct alternative text; decorative images use empty alt.
- Associate labels with controls.
- Preserve keyboard operation and focus movement for interactive elements.
- When tests are written, target user-observable roles, names, states, and interactions.

## Test shape

Applies whenever tests are written under project policy or on explicit request.

- Presentational behavior: Testing Library queries by role/name.
- Hooks: `renderHook` for observable return/state transitions.
- Multi-boundary flows: integration tests with established backend mocks.
- Assert logical DOM structure, accessible names/states, callbacks, keyboard/focus transitions, and state outcomes.
- Do not assert CSS appearance, computed style, layout geometry, screenshots, pixel diffs, stacking, cascade, or hover/focus paint results in DOM-only tests.

Use `test-selection-and-verification` to choose commands and `evidence-before-completion` for claims.

## Done when

- React ownership, placement, accessibility, and test shape fit the touched behavior.
- Suite selection and completion remain delegated to their owning skills.
