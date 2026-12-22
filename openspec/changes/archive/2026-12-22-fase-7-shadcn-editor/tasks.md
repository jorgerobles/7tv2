# Tasks

## 1. Design-system foundation

- [x] 1.1 Add `tailwindcss` v4, `@tailwindcss/vite`, `@rjsf/shadcn`, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `react-resizable-panels` and the Radix primitives used by the shadcn components; bump `@rjsf/core`, `@rjsf/utils`, `@rjsf/validator-ajv8` to the `@rjsf/shadcn` peer-compatible 6.11.x line, and verify `npm ls @rjsf/core @rjsf/utils @rjsf/shadcn` resolves without peer errors
- [x] 1.2 Wire `@tailwindcss/vite` in `vite.config.ts`; author the Tailwind v4 entry and shadcn theme tokens in `src/assets/index.css` (including `@source` for `@rjsf/shadcn`); add `src/lib/utils.ts` (`cn`) and shadcn primitives under `src/components/ui/` (button, input, textarea, select, label, checkbox, slider, accordion, collapsible, dropdown-menu, dialog/alert-dialog, sheet, tabs, badge, tooltip, resizable, toggle-group) and verify `npm run type-check` passes and the dev server boots without CSS errors
- [x] 1.3 Point `CharacterEditor` at `@rjsf/shadcn`'s `Form` and remove the `@rjsf/react-bootstrap` import; verify a card editor renders its fields in Chrome with no console errors
- [x] 1.4 Update tests that mock `@rjsf/react-bootstrap` or assert Bootstrap classes (`.form-select`, `.accordion`, `bi-check2`) to the shadcn theme/role semantics and verify `npm run test` passes

## 2. Compact layout and sections

- [x] 2.1 Rewrite `GridObjectFieldTemplate` with a 12-column CSS grid honoring `ui:options.grid` spans and compact defaults (short scalars half width, tall fields full width); add unit tests for paired short fields and full-width tall fields and verify they pass
- [x] 2.2 Rewrite `ArrayFieldTemplate` with shadcn primitives while preserving item add/remove behavior; verify existing trait tests and `npm run test` pass
- [x] 2.3 Rationalize `ui:options.grid` in `src/data/*-uischema.json` for all five card types; verify all uiSchema files parse and each card type renders paired columns in Chrome with no console errors
- [x] 2.4 Group editor fields into sections derived from `ui:order` (tabs or collapsible sections) with error navigation to the offending field; verify with a unit test plus Chrome check that validation errors reveal their field
- [x] 2.5 Remove Bootstrap layout leftovers from `src/assets/editor.css` (global `fieldset .form-group` flex override, inline-margin replacements) while preserving print rules; verify rendered form groups are not forced full-row and the build succeeds

## 3. Dedicated widgets

- [x] 3.1 Implement the `StatsWidget` 3×2 compact numeric grid (2×3 on small viewports) using schema `minimum`/`maximum`, wired as the `stats` field widget for model and vehicle cards; verify with a unit test and a Chrome edit of multiple stats
- [x] 3.2 Implement the compact weapons editor (one compact block/row per weapon with type, attack, range, strike, effects, add/remove); verify with a unit test and Chrome add/remove preserving the document structure
- [x] 3.3 Implement the compact scalar/numeric widget for short fields (`health`, `ratings`, `cost`, `play`, numeric array item fields); verify label + bounded-width control on one line with a unit test
- [x] 3.4 Restyle trait arrays (`star_quality`, `special_effects`, `mods`, `models`) as compact collapsible items with template summaries and shadcn trait selectors (SFX/SQ/Mod) preserving the v6 `onChange(value, path)` contract; verify with unit tests and a Chrome add/remove/edit trait flow
- [x] 3.5 Restyle `PictureWidget` (compact preview, accessible icon controls for crop/download/remove-background/remove, file upload) preserving background removal; verify with a unit test and a Chrome upload + Remove background + crop flow
- [x] 3.6 Restyle `IconCheckboxes` as a compact grouped toggle grid using the 7TV icon glyphs; verify a unit test toggles a genre value object on/off
- [x] 3.7 Restyle `ObjectSelectField` and `CollapseObjectField` with shadcn primitives preserving JSON-encoded object values and template summaries; update `FormWidgets.test.tsx` and verify `npm run test` passes
- [x] 3.8 Restyle `ToolTextareaWidget` with auto-growing textarea + text-tool toolbar, `__theme` as shadcn select and `tint` as shadcn slider with value display; verify with unit tests and a Chrome text-tool insertion

## 4. App shell and chrome

- [x] 4.1 Replace `SplitPane` in `App.tsx` with a resizable sidebar (default ~420 px, min 340 px, persisted width) and a mobile drawer below 768 px; verify desktop resize persistence and 390 px drawer in Chrome
- [x] 4.2 Restyle `Toolbar`, `Help` and `Rescue` (Ui.tsx): New dropdown, Load YAML, grouped Export dropdown (YAML/images/PDF), Reset all with confirmation dialog, Help panel, Debug rendered only when `import.meta.env.DEV`, lucide icons with accessible names; verify e2e selectors ("New", "Character") still work and Chrome shows no console errors
- [x] 4.3 Restyle `ProfileSelector` and `MiniCard` (humanized group labels without data paths, compact entries, incomplete badge, template creation unchanged); verify with a unit test and Chrome check
- [x] 4.4 Swap the per-card action menu overlay in `Card.tsx` to a shadcn dropdown menu (Remove, Download, Download as Single Image, Download as Separate Images) without touching `src/components/card/**`, `src/themes/**` or `src/assets/card.scss`; verify actions in Chrome and confirm those directories have no diff
- [x] 4.5 Keep the canvas background (grey `#666` with the `canvas.svg` 7TV watermark at bottom right, hidden in print), enlarge the `7TV Studios` heading and keep `casting agency` stacked beneath it

## 5. Bootstrap removal

- [x] 5.1 Remove every remaining `bootstrap`, `react-bootstrap`, `bootstrap-icons`, `@rjsf/react-bootstrap` and `@andrewray/react-split-pane` import/usage and uninstall those dependencies; add a source/DOM guard test asserting no Bootstrap references remain and verify `npm run test` passes
- [x] 5.2 Remove Bootstrap CSS/icon imports from `src/index.tsx` and prune dead rules in `src/assets/resizer.css`, `src/assets/reset.css`, `src/assets/re-reset.css` without touching card/theme styles or print rules; verify `npm run build` succeeds and no `bi-*` classes remain

## 6. Integration verification

- [x] 6.1 Run `npm run type-check`, `npm run test` and `npm run build` with zero errors
- [x] 6.2 Run `npx playwright test` and verify all e2e runtime-smoke tests pass
- [x] 6.3 Chrome headless runtime check (per AGENTS.md): open all five card types at 1440×900 and 390×844, capture screenshots, exercise upload + Remove background, trait add/remove, validation error, and confirm zero console/runtime errors
- [x] 6.4 Confirm the only changes under `src/components/card/**`, `src/themes/**` or `src/assets/card.scss` are the user-requested custom genre tag alignment and the centered model picture; verify `npm audit` reports no new vulnerabilities

## 7. Canvas interactions (user-requested)

- [x] 7.1 Center the model card picture in the gap between the two stat blocks (`left: 32%`, `top: 12.25%`) in `src/assets/card.scss`
- [x] 7.2 Add zoom (wheel around cursor + zoom in/out buttons + reset) and drag pan to the card canvas in `Canvas.tsx` using CSS `zoom` on the stage (crisp text) plus a translated pan wrapper, pinning the stage width to the canvas width so zooming does not reflow/wrap cards, keeping click-to-deselect, card selection and print rules intact
- [x] 7.3 Verify zoom/pan, centered picture and the removed background watermark in Chrome at 1440x900 and 390x844, plus type-check, unit tests, e2e and build

## Workflow follow-up

- Review the layout/widgets in Chrome with the user, then archive this change once visual checks pass.
- Create a separate OpenSpec change for the card canvas interaction (clickable card blocks focusing editor fields).
