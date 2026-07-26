## 1. Dependency upgrade (v5 → v6)

- [ ] 1.1 Install `@rjsf/react-bootstrap@^6` (pulls peer `@rjsf/core@^6`) and `bootstrap-icons`; bump `@rjsf/utils` and `@rjsf/validator-ajv8` to matching v6 in `package.json`
- [ ] 1.2 Run `npm install` and confirm the lockfile resolves all three `@rjsf/*` packages to v6 with no peer warnings
- [ ] 1.3 Run `npm run type-check` and capture the expected failure set (concentrated in `FormWidgets.tsx` deep imports) — do not fix yet

## 2. Rewrite deep `/lib/` imports

- [ ] 2.1 Replace `DescriptionField`, `TextareaWidget`, `FileWidget`, `ObjectField`, `ArrayField` imports in `src/components/FormWidgets.tsx:2-6` with public exports from `@rjsf/core` (or equivalents from `@rjsf/react-bootstrap` / `@rjsf/utils`)
- [ ] 2.2 Resolve every resulting type error until `npm run type-check` passes with 0 errors
- [ ] 2.3 Confirm via search that no `@rjsf/core/lib/` substring remains anywhere in `src/`

## 3. Wire the Bootstrap-5 template package

- [ ] 3.1 Import `templates` and `widgets` from `@rjsf/react-bootstrap` in `src/components/CharacterEditor.tsx`
- [ ] 3.2 Pass them to the `<Form>` (merged with the existing custom `widgets` / `fields` maps) so default controls render via the BS5 template
- [ ] 3.3 Smoke-test each card type (model, vehicle, unit, gadget): open the editor, confirm the form renders, no console errors, selects emit `form-select` class

## 4. Normalize custom widgets to react-bootstrap v2

- [ ] 4.1 Rewrite `ObjectSelectField` (`FormWidgets.tsx:243-288`) to use `react-bootstrap` `Form.Select` instead of `<select className="form-control">`; preserve value/onChange behavior and JSON-encoded enum options
- [ ] 4.2 Rewrite `CollapseObjectField` (`FormWidgets.tsx:226-241`) to use `react-bootstrap` `Accordion` instead of `<details>`/`<summary>`; preserve the templated summary string and default-open state
- [ ] 4.3 Align `ToolArrayField` (`FormWidgets.tsx:215-224`) with the v6 `ArrayFieldTemplate` contract; confirm trait arrays (SFX / SQ / mods) still add/remove items
- [ ] 4.4 Verify `PictureWidget` and `IconCheckboxes` still type-check against v6 `WidgetProps`; fix any prop-contract drift
- [ ] 4.5 Run `npm run test` and `npm run type-check` after each widget change

## 5. Iconography

- [ ] 5.1 Add `import 'bootstrap-icons/font/bootstrap-icons.css';` to `src/index.tsx`
- [ ] 5.2 PictureWidget buttons (`FormWidgets.tsx:159-162`): add icons — Crop (`bi-crop`), Download (`bi-download`), Remove background (`bi-eraser-fill`), Remove (`bi-trash`)
- [ ] 5.3 `TraitSelect` Add button (`CharacterWidgets.tsx:100`): add `bi-plus-lg`
- [ ] 5.4 `MiniCard` "+" button (`CharacterWidgets.tsx:201`): switch to `bi-plus-lg` with `aria-label`/`title`
- [ ] 5.5 Validate submit button (`CharacterEditor.tsx:81`): add `bi-check2`
- [ ] 5.6 Audit any remaining icon-only buttons across the editor; ensure each has a non-empty `title` or `aria-label`

## 6. Layout system

- [ ] 6.1 Replace the `<div style={{ margin: 20 }}>` wrappers in `CharacterEditor.tsx:65,82` with a Bootstrap-5 `Container`/`Row`/`Col` grid
- [ ] 6.2 Apply BS5 spacing utilities (`g-3`, `mb-3`) to form groups; remove any inline margin styles
- [ ] 6.3 Add `ui:rowClass` (or per-field `ui:options`) declarations to uiSchemas in `src/data/*-uischema.json` where adjacent fields should share a row (start with the most obvious pairs on the model card)
- [ ] 6.4 Visually confirm column layout improves width distribution across all four card types

## 7. Button variant audit

- [ ] 7.1 Collapse the button palette to `primary` (affirmative/submit), `secondary` (neutral), `danger` (destructive/crop/remove); reassign the `info`/`success`/`warning` buttons in `FormWidgets.tsx` and `CharacterWidgets.tsx` accordingly
- [ ] 7.2 Document the variant policy in a short comment block or doc note referenced from `CharacterEditor.tsx`

## 8. CSS prune

- [ ] 8.1 Audit `src/assets/editor.css`; remove rules now shadowed by `@rjsf/react-bootstrap` (e.g. `.form-control` overrides targeting selects, `.details`/`.summary` styles)
- [ ] 8.2 Keep only app-specific overrides (e.g. `.pictureWidget`, `.iconCheckboxes`, `.profileSelector`, `.miniCard` layout)
- [ ] 8.3 Visual diff each card type before/after the prune

## 9. Tests and verification gate

- [ ] 9.1 Add unit tests covering normalized widgets: `ObjectSelectField` renders `Form.Select`; `CollapseObjectField` renders `Accordion`
- [ ] 9.2 Add a test asserting no `@rjsf/core/lib/` imports remain (grep guard)
- [ ] 9.3 Add a test asserting the Validate submit button carries a `bi-check2` icon and `primary` variant
- [ ] 9.4 `npm run type-check` passes with 0 errors
- [ ] 9.5 `npm run test` passes (100% green)
- [ ] 9.6 `npm run build` succeeds
- [ ] 9.7 Chrome headless runtime check (per AGENTS.md): start dev server, open each card type, confirm no console errors and no "Uncaught runtime errors" overlay
