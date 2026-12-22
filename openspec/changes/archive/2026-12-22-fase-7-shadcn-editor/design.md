# Design

## Context

Current stack for the editor chrome: React 18, TypeScript, Vite 8, Redux Toolkit, RJSF 6 (`@rjsf/core`, `@rjsf/react-bootstrap`, `@rjsf/utils`, `@rjsf/validator-ajv8` at 6.7.1), Bootstrap 5 + `react-bootstrap` 2 + `bootstrap-icons`, and `@andrewray/react-split-pane`. Custom widgets live in `src/components/FormWidgets.tsx` and `src/components/CharacterWidgets.tsx`; layout templates in `GridObjectFieldTemplate.tsx` and `ArrayFieldTemplate.tsx`; app shell in `App.tsx`; toolbar/help/debug in `Ui.tsx`.

Observed layout problems (Chrome 1440×900 and 390×844):
- No `grid` option on `stats`, `weapons`, `models`, etc. → each attribute renders as its own full-width row.
- `editor.css` forces `fieldset .form-group { display: flex }`, so even paired grid columns are cramped and descriptions wrap per letter.
- Sidebar is fixed min 300 px; on 390 px viewport the card canvas is squeezed to ~90 px.
- Toolbar buttons are seven full-width saturated buttons without hierarchy; `Reset all` is `info` (primary-looking) and destructive; `Debug` is always visible.

Constraints from the user:
- Bootstrap is removed completely, not kept alongside shadcn.
- Card rendering (`src/components/card/**`, `src/themes/**`, card helpers) is untouched; clickable cards focusing the editor is a separate change. User-requested canvas additions (custom genre tag icons, centered model picture, zoom/pan) are in scope and limited to those spots.
- `stats` and other dense fields need dedicated widgets, not generic full-row fields.

## Goals / Non-Goals

**Goals:**
- One design system: Tailwind CSS v4 + shadcn primitives + `@rjsf/shadcn` RJSF theme; zero Bootstrap imports, classes or CSS in the app.
- Compact editor: short fields sit two per row by default; `stats` is a 3×2 widget; traits and weapons are compact list editors; sections are grouped.
- Responsive shell: resizable sidebar on desktop, drawer/overlay on small viewports; canvas area keeps its existing markup and styling.
- Keep card canvas rendering and export output byte-for-byte equivalent (no visual changes to cards).

**Non-Goals:**
- Redesigning `CardFront`, `CardBack`, `ModsTable`, `src/themes/**`, `card.scss` or card export (`html2canvas`/PDF paths).
- Clickable card blocks focusing editor fields (`data-path` bridge, hover hotspots, scroll/focus store) — separate change on the canvas side.
- Changing JSON schema semantics, validation rules, stored data format or card types.
- Dark/light theme switching UI (the app stays on one dark canvas-oriented theme; tokens allow future theme addition).

## Decisions

### Decision 1 — Tailwind v4 + `@rjsf/shadcn` as the single theme

**Choice:** Add Tailwind CSS v4 through `@tailwindcss/vite` (CSS-first config in `src/assets/index.css`), shadcn primitive components authored under `src/components/ui/`, and bump `@rjsf/*` to the 6.11.x line required by `@rjsf/shadcn@6.11.1` peers. Pass `@rjsf/shadcn` theme templates/widgets to `<Form>`. Scan `@rjsf/shadcn` sources via `@source "../node_modules/@rjsf/shadcn"` so its Tailwind classes are generated without importing its prebuilt CSS bundle.

**Alternatives considered:**
- *Import `@rjsf/shadcn/dist/default.css`.* Rejected: it is a complete Tailwind build with preflight and its own palette, which would fight app tokens and duplicate preflight.
- *`@rjsf/mantine`.* Rejected: heavier runtime, CSS-in-JS, no Tailwind alignment; user asked for shadcn.
- *Keep Bootstrap + add shadcn on forms only.* Rejected by user (replace Bootstrap completely) and would keep two resets/palettes.

**Rationale:** shadcn gives owned, accessible primitives and the official RJSF 6 theme matches the installed RJSF line; Tailwind v4 needs no PostCSS config and integrates with Vite 8.

### Decision 2 — Remove Bootstrap in a single branch, delete dependency at the end of migration

**Choice:** Migrate components first (they can coexist briefly with both stylesheets), then remove `bootstrap`, `bootstrap-icons`, `react-bootstrap`, `@rjsf/react-bootstrap`, `@andrewray/react-split-pane` imports and deps in one commit-sized step, including the `Card.tsx` action dropdown.

**Alternatives considered:**
- *Hedge by keeping Bootstrap CSS for the canvas.* Rejected: card styles are self-contained (`card.scss`, theme SCSS do not use Bootstrap utilities), so Boot­strap CSS is only needed by `Card.tsx`'s dropdown.

**Rationale:** Canvas components use `card.scss`/themes only; the only Bootstrap consumer inside the canvas is the per-card action menu in `Card.tsx`, which is app chrome, not card rendering. Swapping that menu keeps the canvas render untouched and allows a complete dependency removal.

### Decision 3 — App shell with `react-resizable-panels` and responsive drawer

**Choice:** Replace `SplitPane` with shadcn `Resizable` (`react-resizable-panels`), sidebar default 420 px / min 340 px; below `md` (768 px) the editor moves into a slide-over sheet/drawer toggled by a header button; canvas keeps `.canvas` class, `onClick` deselect and print rules.

**Alternatives considered:**
- *Fixed CSS grid sidebar.* Rejected: loses the user-resizable split and persisted position (`splitPos`).
- *Touch `@andrewray/react-split-pane` styles.* Rejected: dependency is old/unstyled and can't do mobile drawer.

**Rationale:** Keeps desktop behavior (resizable, persisted width in `localStorage`) while making mobile usable.

### Decision 4 — Layout tokens: reuse `ui:options.grid` numbers as 12-column spans

**Choice:** `GridObjectFieldTemplate` renders a `grid grid-cols-12 gap-2`; each property gets `col-span-12 md:col-span-<grid[name] || default>`. Defaults: short scalar fields (string/integer/boolean/enum ≤ few options) span 6; textarea, arrays, picture, icon checkboxes, stats, weapons span 12. `ui:options.grid` stays in the uiSchemas (model already declares 6/6 pairs) and other uiSchemas gain only the entries that improve pairing.

**Alternatives considered:**
- *Rewrite each widget to a bespoke layout.* Rejected: leaves ordinary fields full-row and drifts per card type.
- *Bootstrap-free flex rows manually per field.* Rejected: duplicates grid logic in every widget.

**Rationale:** Declarative, N per card type, testable; the same option keys already exist in schemas.

### Decision 5 — Dedicated widgets for dense data

**Choice:**
- `StatsWidget` (registered via `ui:field`/`ui:widget` for `stats`): 3×2 (md) / 2×3 (sm) grid of labelled numeric inputs; reads `minimum`/`maximum`/`default` from schema; keeps `onChange` per stat and RJSF error display.
- `WeaponsWidget`/field: one compact row per weapon (`type`, `attack`, `range`, `strike`, `effects` in a 12-col grid), add/remove buttons; reuses schema order.
- `CompactScalarWidget`: label + small input on one line for `health`, `ratings`, `cost`, `play` etc.; width bounded by its grid cell.
- Trait arrays (`star_quality`, `special_effects`, `mods`, `models`): compact collapsible list items using the existing `{name} ({cost})` template summary, trait selector inline; add/remove kept.
- `PictureWidget`: compact preview with the existing crop/download/remove-background/remove actions as icon buttons with tooltips; file input retained.
- `__theme`: shadcn Select; `tint`: shadcn Slider; `genres`: compact grouped icon toggle grid (same 7TV glyphs); `ToolTextareaWidget`: shadcn Textarea + text-tool toolbar, auto-height instead of forced `rows: 15`.
- `ObjectSelectField`: shadcn Select/Combobox preserving JSON-encoded enum values; `CollapseObjectField`: shadcn Collapsible/Accordion.

**Alternatives considered:**
- *Only restyle generic RJSF fields.* Rejected: does not fix the full-row-per-attribute problem the user called out.
- *Flatten stats into 6 grid entries in uiSchema.* Rejected: more markup per field, repeated label/validation, no consistent min/max treatment.

**Rationale:** The dense fields get compact, domain-appropriate controls; generic fields stay on `@rjsf/shadcn`.

### Decision 6 — Sections instead of one scroll

**Choice:** Group editor sections as collapsible sections or tabs derived from `ui:order` (Basic info / Attributes / Traits / Details & custom); open the first group by default; validation errors surface in an error list and open the section containing the first error. No new uiSchema requirement per card; grouping is code-level mapping by field name with a fallback bucket.

**Alternatives considered:**
- *Add `ui:section` to every uiSchema.* Rejected: touches five data files for presentation only; can be added later if needed.

**Rationale:** Reduces scroll length without changing schema data contract; the future canvas-click-to-focus change can reuse the same section-aware focus logic.

### Decision 7 — Preserve tests and e2e contracts

**Choice:** Update unit tests that assert Bootstrap artifacts (`FormWidgets.test.tsx` `.form-select`/`.accordion`, `CharacterEditor.test.tsx` `bi-check2`) to shadcn semantics (role/label/text and data attributes); keep e2e `getByRole`/text selectors working ("New", "Character", etc.); add tests for `StatsWidget` bounds and default-grid pairing; verify with `npm run type-check`, `npm run test`, `npm run build`, `npx playwright test`, plus Chrome screenshots at 1440×900 and 390×844 and a runtime check of picture upload/background removal and trait add/remove.

### Decision 8 — Canvas zoom/pan and card picture centering

**Choice:** Wrap the canvas cards in a `Canvas.tsx` pan wrapper (`transform: translate(x,y)`) around a stage scaled with the CSS `zoom` property (not `transform: scale()`, which stretched the cached 1x bitmap and blurred text). The stage width is pinned to the unzoomed canvas width (ResizeObserver) because percentage widths inside a zoomed element divide by the zoom factor and wrapped the cards when zooming in. Wheel zooms around the cursor (native non-passive listener), drag pans (pointer capture, 3 px threshold), and a small bottom-right control group offers zoom out, percentage readout, zoom in and reset. A drag suppresses the click that ends it so card selection and canvas deselect are not triggered by panning. Print rules reset the stage transform. The model picture is centered between the stat blocks (`left: 32%`, `top: 12.25%`); the canvas keeps its grey background with the `canvas.svg` watermark at bottom right (moved from `html, body` to `.canvas`, reset in print) and the `7TV Studios` title enlarged with its tagline stacked below.

**Alternatives considered:**
- *CSS `zoom` or scroll-based zoom.* Rejected: `zoom` changes layout and is non-standard; scroll-based zoom breaks cursor-anchored zooming.
- *Fit-to-window zoom controls only.* Rejected: user asked for zoom and pan directly on the cards.

**Rationale:** Transform-based zoom/pan keeps card rendering untouched and works with any card count; centering percentages match the model layout geometry (stat blocks at 4–32% and 68–96%, 12–38% height).

## Risks / Trade-offs

- **Trait array / v6 field contract regressions** → keep `ToolArrayField`'s `SchemaField` + `ui:field` stripping behavior and v6 `onChange(value, path)` call; cover with existing tests plus Chrome interaction.
- **`@rjsf/shadcn` peer version mismatch** (installed `@rjsf/*` is 6.7.1, shadcn needs ^6.11.1) → bump all four RJSF packages together; verify with `npm ls @rjsf/core @rjsf/utils @rjsf/shadcn`.
- **Tailwind preflight vs existing CSS** (`reset.css`, `re-reset.css`, `card.scss`, print rules) → load Tailwind after resets; keep card canvas CSS untouched; verify cards visually both in editor and in print/media-print.
- **Canvas regression by accident** → review `git diff --stat` before finishing; the only card-file diffs allowed are the user-requested custom genre tag alignment (`CardFront.tsx`, `CardBack.tsx`, `card.scss`) and the model picture offset (`card.scss`).
- **Bundle size** (Tailwind + Radix + lucide) → import only used primitives/icons; verify build output size versus current main bundle.
- **Picture widget image UX on mobile** → compact preview with max-height and object-fit, verify crop still works.
- **Print output** → keep `@media print` rules in `index.css` and verify export path untouched.

## Migration Plan

1. **Foundation:** add Tailwind v4 + `@tailwindcss/vite`, shadcn primitives, theme tokens; bump `@rjsf/*` to match `@rjsf/shadcn`; add `data-bs-theme`-free global base; verify type-check/build before touching components.
2. **Editor form:** swap `<Form>` theme to `@rjsf/shadcn`, rewrite `GridObjectFieldTemplate`/`ArrayFieldTemplate` to CSS grid/shadcn, add compact defaults; rewrite `FormWidgets` and `CharacterWidgets` widgets; add `StatsWidget` and weapons/compact array widgets; update uiSchemas grid/order.
3. **Shell/chrome:** migrate `App`, `Ui` (Toolbar/Help/Rescue), `ProfileSelector`/`MiniCard`; add responsive drawer; swap `Card.tsx` overlay menu to shadcn.
4. **Bootstrap removal:** remove imports/CSS/deps (`bootstrap`, `react-bootstrap`, `bootstrap-icons`, `@rjsf/react-bootstrap`, `@andrewray/react-split-pane`), prune dead CSS (`editor.css`, `resizer.css`, resets), confirm no `bootstrap`/`react-bootstrap`/`bi-` references remain.
5. **Verification gate:** type-check, unit tests, build, Playwright e2e, Chrome runtime check across all card types (desktop + mobile, upload/background removal, trait add/remove, validation errors), `npm audit` and `git diff --stat` confirming canvas files untouched.

**Rollback:** single branch; dependency and component changes are independent commits, revertible in reverse order. No data migration or stored-state schema change (persisted `splitPos` falls back to default width).
