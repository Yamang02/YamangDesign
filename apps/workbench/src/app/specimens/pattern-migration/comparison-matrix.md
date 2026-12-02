# P14 Pattern migration comparison

This comparison uses the read-only Workbench Button, Card, Badge, and Input implementations and the existing `@yamang/design` Recipe contract. The side-by-side specimen applies the same P10 Slice Theme to both implementations. Existing React behavior and public component props remain Workbench-owned.

Classification:

- **A — Recipe addition:** added to Package metadata/CSS using only the frozen Slice Token set.
- **B — intentionally kept out:** remains an app-level behavior or the existing Package visual contract is retained with a documented reason.
- **C — deferred:** exact preservation needs a token or contract outside the frozen Slice scope; ask PM before reassigning Foundation work.

## Button

| Axis | Existing Workbench | Package Recipe | Classification and reason |
| --- | --- | --- | --- |
| Variant | `primary`, `secondary`, `accent`, `outline`, `ghost`, `subtle`; selectors use `data-variant`. | `appearance=filled/outline`; selectors use `data-variant-appearance`. `primary` is represented by existing `filled`. Existing Package `outline` keeps its `bg-surface` fill. | **B:** keep the P06/P10 appearance values and the existing solid-surface outline. The legacy transparent outline is not substituted for the existing Package value. **C:** secondary/accent need `action-secondary-*`, `action-accent-*`, and matching on-action colors; ghost/subtle need `bg-muted`; none are in the 72-token Slice. |
| Base visual | Label size/leading/weight, no border, `radius-md`, `shadow-sm` on primary, and the Workbench interactive transition token. | Body-md on filled and a visible border; existing Package CSS remains unchanged. | **B:** keep the P06/P10 body typography and Recipe paint contract. |
| Size | `sm/md/lg`, `data-size`; all use label typography. Horizontal padding is spacing 3/4/5. | `size=sm/md/lg`, `data-variant-size`; body-sm/md/lg typography. Horizontal padding is spacing 3/4/6. | **B:** keep the Package body hierarchy and existing size values. **C:** exact `lg` horizontal padding needs `--ds-spacing-5`, which is outside the Slice. |
| State | Native `disabled`, `data-disabled`; disabled opacity 0.5 and `pointer-events:none`; focus uses `border-focus`; press translates by `border-width` and uses `shadow-inset`. | Native state selectors plus `data-state-disabled/focused/pressed`; focus uses the Package focus-ring tokens. | **B:** retain the P10 focus-ring and state contract. Disabled uses Package `bg-subtle`/`border-default`/`text-muted`. **C:** exact pressed shadow needs `--ds-shadow-inset`, outside the Slice. |
| Anatomy / layout | One button root; `fullWidth` controls `width:100%`; native type, click handler, and children. | One `.ds-button` root; interaction remains consumer-owned. | **B:** full-width is consumer layout, not Recipe anatomy; React behavior stays in Workbench. |

## Card

| Axis | Existing Workbench | Package Recipe | Classification and reason |
| --- | --- | --- | --- |
| Variant | `elevated`, `outlined`, `flat`, selected by `data-variant`. | Existing `emphasis=default/featured` remains unchanged. Added `surface=elevated/outlined/flat`. | **A:** surface variants use `bg-surface-brand`, `bg-base`, `bg-surface`, `border-default`, and `shadow-md`, all in the Slice. |
| Padding | `none/sm/md/lg`, selected by `data-padding`; values 0, spacing 3/4/6. | Added `padding=none/sm/md/lg` as `data-variant-padding`; values match the existing Workbench scale. | **A:** additive axis; existing `emphasis` values and P10 specimen selectors are unchanged. |
| State | `hoverable` gates variant-specific hover CSS; `clickable` switches the root to a button; `disabled` suppresses the handler. | Existing `hovered/focused` visual states remain; consumer selects states and owns interaction semantics. | **B:** Package does not add React click/disabled behavior. Flat hover maps `bg-muted` to the available `bg-subtle`. **C:** exact elevated hover needs `shadow-lg`, outside the Slice. |
| Anatomy | `Header`, `Body`, `Footer` section components emit module classes. | Added `.ds-card__header`, `.ds-card__body`, and `.ds-card__footer`; existing `title/content` anatomy remains. | **A:** added anatomy uses Slice heading/body/spacing values. **C:** exact separator color needs `border-subtle`; this implementation uses in-scope `border-default`. |
| Visual values | Elevated: `bg-surface-brand`, `border-subtle`, `shadow-md`; outlined: `bg-base`, `border-default`, no shadow; flat: `bg-surface`, no border/shadow. The root clips overflow. | New surfaces match the backgrounds and shadow roles; elevated/separator borders use `border-default`. | **C:** exact elevated border and separator need `border-subtle`, outside the Slice. Package does not add the legacy root overflow behavior. |

## Badge

| Axis | Existing Workbench | Package Recipe | Classification and reason |
| --- | --- | --- | --- |
| Variant | `primary/secondary/accent/outline/subtle`; selectors use `data-variant`. | No variant axis; base `.ds-badge` uses `bg-subtle`, `border-default`, `text-primary`. | **B:** P06's shared fixture and existing Recipe contract test require Badge to remain without variant axes; P10 consumes this base expression. **C:** secondary/accent and subtle exact colors need tokens outside the Slice. |
| Size | `sm/md`, `data-size`; spacing 1/3 and 2/4; typography uses `text-xs`/`text-sm`. | No size axis; existing base uses label typography and spacing 1/3. | **B:** keep the P06 minimal Badge contract. **C:** exact `text-xs`/`text-sm` preservation requires tokens outside the Slice. |
| State / anatomy | No visual state or section anatomy; native `span`. | No visual state or anatomy; native `span`. | **B:** no difference to migrate. |

## Input

| Axis | Existing Workbench | Package Recipe | Classification and reason |
| --- | --- | --- | --- |
| Appearance | `outline/filled/flushed`, `data-variant`. | Added `appearance=outline/flushed` as `data-variant-appearance`; `outline` maps to `bg-base`, `flushed` uses a bottom border. | **A:** both additions use Slice surface, border, and focus tokens. **C:** `filled` needs `bg-muted`, outside the Slice. |
| Size | `sm/md/lg`, `data-size`; block/inline padding is 1/3, 2/4, 3/5. | Existing `size=sm/md/lg`, `data-variant-size`; fixed heights with inline padding 2/3/4 and no block padding. | **B:** keep P06 sizing unchanged. **C:** exact legacy `lg` needs `--ds-spacing-5`; full vertical padding alignment needs a separate compatibility axis. |
| Base visual | `width:100%`, `box-sizing:border-box`, `radius-md`, size-specific vertical and horizontal padding. | Recipe keeps current width and sizing rules; size axis remains `sm/md/lg`. | **B:** vertical padding and wrapper width remain consumer composition/layout. **C:** exact `lg` horizontal padding needs `--ds-spacing-5`. |
| State | `disabled`, `readOnly`, `required`, `isError`; `data-disabled` is native, error uses `data-error`; focused outline/filled/flushed treatments differ. | Existing `disabled/invalid/focused` state attributes use `data-state-*`; invalid uses `feedback-error-*`; flushed focus gets a bottom-border focus treatment. | **A:** flushed focus and invalid states use in-scope border/focus/error tokens. **B:** Package error semantics remain `aria-invalid` plus `data-state-invalid`; consumer supplies label/description relationships. **C:** exact disabled colors need `bg-muted` and `border-subtle`. |
| Anatomy / layout | Wrapper, optional label, required marker, input, optional alert; `fullWidth` applies to wrapper. | Recipe styles the native input only; label, helper/error text, and width belong to the consumer. | **B:** preserve Workbench input behavior and keep composition/layout out of the Recipe. |

## Link and Composition

| Asset | Existing Workbench | Package contract | Classification and reason |
| --- | --- | --- | --- |
| Link | No reusable Workbench Link component or Link CSS Module was found; current anchors are page/shell-specific. | Existing `inline/navigation` appearances and hovered/focused/pressed states remain unchanged. | **B:** there is no stable legacy component expression to migrate. The specimen shows the Package Recipe alone rather than inventing a Workbench counterpart. |
| Container / Grid / Stack | LayoutArticle and LayoutDashboard use page-local container/grid CSS; no reusable generic Container, Grid, or Stack component matches these contracts. | Existing Container/Grid/Stack composition metadata and CSS remain unchanged. | **B:** page examples are not reusable layout primitives; no composition change is justified. |

## Contract basis

- P12 Inventory §7 decision items 3–4 select only the P10-verified Button/Link/Card/Badge/Input family and grant the separate `pattern-migration` specimen path.
- Vertical Slice Contract §4.1 fixes the 72 Slice Tokens; §6 fixes `data-variant-{axis}` / `data-state-{state}` naming and Package cascade layers; §7 preserves the shared P06 Recipe fixture.
- Asset Governance §2 and §9 assign Recipe verification to its expression contract, representative specimen, and required accessibility evidence. Package Release Policy treats compatible Recipe additions as Minor-level additions; this work does not promote Candidate assets to Stable.
- New Card/Input background and border token pairs are included in the Recipe verification metadata so the P10 Candidate contrast audit can report the added usages.
