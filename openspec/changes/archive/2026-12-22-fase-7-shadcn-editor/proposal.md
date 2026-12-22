## Why

The editor is still a Bootstrap-5 form with a 300 px fixed sidebar and one full-width row per attribute, so short numeric fields (`stats`, `health`, `ratings`, `cost`) waste vertical space and the four card types read as long, unstructured forms. The user asked to modernize the editor with shadcn, replace Bootstrap completely, give `stats` and other fields dedicated compact widgets, and keep the card canvas zone untouched (it moves to a separate change). Relates to AUDIT.md §1 (UI Kit, component mix), §2 (react-bootstrap modernization), §3 (patrones de diseño).

## What Changes

- **BREAKING — Replace Bootstrap completely.** Remove `bootstrap`, `react-bootstrap`, `bootstrap-icons`, `@rjsf/react-bootstrap` and `@andrewray/react-split-pane`; add Tailwind CSS v4, shadcn-style primitives, `lucide-react`, and `@rjsf/shadcn` (RJSF 6 theme matching the installed `@rjsf/*` 6.x line). Every `bootstrap` / `react-bootstrap` import and class is removed from app code, CSS and tests.
- **App shell and chrome on shadcn primitives.** Sidebar/editor and canvas split becomes a resizable layout that collapses to a drawer below the md breakpoint; Toolbar, Help, Debug, ProfileSelector, MiniCard, array/field templates and custom widgets render with shadcn components. Toolbar actions grouped semantically (New, Load YAML, Export group, destructive Reset all with confirmation); Debug only in development.
- **Compact form layout.** Replace Bootstrap rows/columns and the `fieldset .form-group { display: flex }` hack with a 12-column CSS grid driven by `uiSchema` `ui:options.grid`. Short scalar fields default to half width (two per row), tall fields (textareas, arrays, photos) take the full row. Sections are grouped instead of one endless scroll.
- **Dedicated widgets for compact data entry.** New `StatsWidget` (3×2 numeric grid with min/max from schema) for `stats`; compact inline numeric/scalar widget for `health`, `ratings`, `cost`, `play`, `range`, `strike`; compact weapons editor (one row per weapon); compact collapsible trait arrays (SFX / Star Quality / Mods); shadcn rewrites of `PictureWidget`, `IconCheckboxes`, `ObjectSelectField`, `CollapseObjectField`, `ToolTextareaWidget`, `ProfileSelector` and `__theme` / `tint`.
- **Card canvas scope.** `CardFront`, `CardBack`, `ModsTable`, card helpers, `src/themes/**` and card-canvas click-to-editor interactions stay out of scope and reserved for a separate change. During review the user requested three focused canvas changes: custom genre icons on the card tag strip, centering the model card picture between the stat blocks, and canvas zoom/pan. Only the per-card action menu overlay in `Card.tsx`, the tag alignment, the model picture offset and the new zoom/pan wrapper (`Canvas.tsx`) are touched; card rendering and themes otherwise stay unchanged.
- **Supersedes fase-6's Bootstrap-5 direction.** `fase-6-design-system-rjsf` adopted `@rjsf/react-bootstrap` and Bootstrap icons; this change replaces that layer. fase-6 remains unarchived until this change lands.

## Capabilities

### New Capabilities

- `editor-design-system`: The app-wide visual foundation and chrome — shadcn/Tailwind component layer, single theme token set, replacement of all Bootstrap styling, responsive resizable sidebar with mobile drawer, semantic toolbar actions, Help and development-only Debug, and profile/casting selector presentation.
- `form-layout`: Compact, responsive layout of the character editor form — 12-column grid driven by `ui:options.grid`, compact defaults for short fields, full-width for tall fields, and grouped form sections.
- `form-widgets`: Domain-specific and compact form controls — statistics grid, weapons editor, compact scalar/numeric inputs, collapsible trait arrays, picture widget, icon checkboxes, object select, textarea with text tools, theme select and tint slider.

### Modified Capabilities

None. `card-render-helpers` and `custom-hooks` are unaffected; the card canvas and themes are unchanged.

## Impact

- **Dependencies (add):** `tailwindcss` v4, `@tailwindcss/vite`, `@rjsf/shadcn`, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, Radix primitives required by the shadcn components, `react-resizable-panels`.
- **Dependencies (remove):** `bootstrap`, `react-bootstrap`, `bootstrap-icons`, `@rjsf/react-bootstrap`, `@andrewray/react-split-pane`.
- **Dependencies (bump):** `@rjsf/core`, `@rjsf/utils`, `@rjsf/validator-ajv8` to the version matching `@rjsf/shadcn` (peer range).
- **Code — app shell/chrome:** `src/index.tsx`, `src/components/App.tsx`, `src/components/Ui.tsx`, `src/components/CharacterWidgets.tsx` (ProfileSelector, MiniCard, trait selects), `src/components/CharacterEditor.tsx`, `src/components/ArrayFieldTemplate.tsx`, `src/components/GridObjectFieldTemplate.tsx`, `src/components/FormWidgets.tsx`; new `src/components/ui/*` and `src/lib/utils.ts`.
- **Code — canvas boundary:** `src/components/Card.tsx` only, replacing its action dropdown with the shadcn menu; no changes to `src/components/card/**`, `src/themes/**`, `src/assets/card.scss`.
- **Styles:** `src/assets/index.css` (Tailwind entry + theme tokens, canvas zoom/pan styles, canvas background/watermark scoped to `.canvas`), `src/assets/editor.css`; `src/assets/resizer.css`, `src/assets/reset.css`, `src/assets/re-reset.css` deleted after Bootstrap removal; `card.scss` only for custom genre tag alignment and the centered model picture; print rules preserved.
- **Schemas / data:** `src/data/*-uischema.json` grid and order options rationalized per card type (no schema/quota/validation changes).
- **Tests:** unit tests asserting Bootstrap classes (`form-select`, `accordion`, `bi-*`) are updated to shadcn equivalents; new tests for `StatsWidget` and compact layout; e2e labels/roles kept compatible.
- **Risk:** full design-system swap; highest risk is form widget behavior regression (trait arrays, picture crop/background removal, text tools, validation) and print output. Mitigation: verify all four card types in Chrome at desktop and mobile widths, keep card canvas and export paths untouched.
