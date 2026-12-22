## Why

The character editor is functional but visually incoherent. Root cause: `@rjsf/core` v5 default templates emit Bootstrap-3-era markup layered on top of the Bootstrap-5 CSS shipped in fase-2, with no icon system, no layout grid, and a mix of raw HTML (`<select className="form-control">`, `<details>/<summary>`) alongside modern `react-bootstrap` v2 components. The result reads as a crude tool — missing icons, inconsistent widths, mismatched controls. This change introduces a coherent design-system layer so the form-heavy editor feels like a polished application. Relates to AUDIT.md §1 (Puntos débiles: UI Kit, component mix), §2 (react-bootstrap modernization), §3 (patrones de diseño).

## What Changes

Ordered by risk: critical structural → moderate → enhancement.

- **BREAKING — Upgrade `@rjsf/core` v5 → v6** (with `@rjsf/utils` and `@rjsf/validator-ajv8` bumped to matching v6). v6 finalizes the validator API and requires React 18+ (already satisfied). This unblocks the official Bootstrap-5 template package, which has no v5 release.
- **Adopt `@rjsf/react-bootstrap`** as the RJSF template/field/widget layer. Provides coherent Bootstrap-5 markup for every default widget, `ArrayFieldTemplate`, `ObjectFieldTemplate`, `WrapIfAdditionalTemplate`, and `ErrorList`. Replaces the implicit default (BS3 semantics) currently rendered by `CharacterEditor.tsx:66`.
- **Rewrite deep imports** in `src/components/FormWidgets.tsx:2-6` — currently `import ... from "@rjsf/core/lib/components/{templates,widgets,fields}/..."`. These `/lib/` deep paths are unstable in v6; switch to public package exports or to the equivalents provided by `@rjsf/react-bootstrap`.
- **Normalize custom widgets/fields to react-bootstrap v2** idioms:
  - `ObjectSelectField` (`FormWidgets.tsx:243-288`): raw `<select className="form-control">` → `Form.Select`.
  - `CollapseObjectField` (`FormWidgets.tsx:226-241`): raw `<details>/<summary>` → react-bootstrap `Accordion`.
  - `ToolArrayField` wrapper (`FormWidgets.tsx:215-224`): align with v6 `ArrayFieldTemplate` contract.
- **Add `bootstrap-icons`** dependency and replace text-only buttons with icon + label (or icon-only + tooltip) across `FormWidgets.tsx` (Crop/Download/Remove-background/Remove buttons at lines 159-162), `CharacterWidgets.tsx` (Add button at line 100, MiniCard "+" at line 201), and `CharacterEditor.tsx` (Validate button at line 81).
- **Layout system**: replace inline `style={{ margin: 20 }}` (`CharacterEditor.tsx:65,82`) with the Bootstrap-5 grid (`Row`/`Col`) and spacing utilities (`g-3`, `mb-3`, etc.). Use RJSF `uiSchema` row/grid options for column layout of adjacent fields.
- **Button variant palette**: define a semantic policy (primary / secondary / danger) and apply consistently. Remove ad-hoc `info` / `success` / `warning` variants where they carry no semantic meaning.
- **Audit `src/assets/editor.css`**: prune rules now shadowed by the `@rjsf/react-bootstrap` template package; keep only app-specific overrides.

## Capabilities

### New Capabilities

- `form-template-system`: The RJSF rendering contract — `@rjsf/react-bootstrap` integration providing coherent Bootstrap-5 markup for all default widgets, field/array/object templates, and error display; plus normalization of the app's custom widgets (`PictureWidget`, `IconCheckboxes`, `ToolArrayField`, `ObjectSelectField`, `CollapseObjectField`) and a consistent button-variant policy.
- `form-iconography`: Icon system (`bootstrap-icons`) and icon/button conventions applied across editor controls (form tools, picture widget actions, trait selectors, submit).
- `form-layout`: Grid and spacing system for the CharacterEditor form surface — Bootstrap-5 `Row`/`Col`, RJSF `uiSchema` row classes, and a spacing scale replacing inline styles.

### Modified Capabilities

None. The custom form widgets are currently unspecified implementation (no entry in `openspec/specs/`); they become part of the new `form-template-system` capability. Existing `card-render-helpers` and `custom-hooks` specs are unaffected.

## Impact

- **Dependencies (add):** `@rjsf/react-bootstrap`, `bootstrap-icons`.
- **Dependencies (bump):** `@rjsf/core`, `@rjsf/utils`, `@rjsf/validator-ajv8` v5 → v6.
- **Dependencies (remove):** none.
- **Code — components:**
  - `src/components/CharacterEditor.tsx` — `Form` import + template/widgets prop wiring; remove inline margin style; Validate button icon.
  - `src/components/FormWidgets.tsx` — rewrite 5 deep `/lib/` imports; normalize `ObjectSelectField`, `CollapseObjectField`, `ToolArrayField`; icon + variant pass on PictureWidget buttons.
  - `src/components/CharacterWidgets.tsx` — icon + variant pass on `TraitSelect` Add button and `MiniCard` button.
  - `src/index.tsx` — import `bootstrap-icons/font/bootstrap-icons.css`.
  - `src/assets/editor.css` — prune shadowed rules.
- **Schemas / data:** no schema (`src/data/*-schema.json`) or uiSchema (`src/data/*-uischema.json`) changes expected, though uiSchema may gain `ui:rowClass` / grid options for column layout.
- **Risk:** v5→v6 is a major version bump. Highest-risk areas are the 5 deep imports in `FormWidgets.tsx` and the custom widgets whose props contract may have shifted between versions. Mitigation: every character card type (model, vehicle, unit, gadget) must be exercised after migration.
- **Backend / API:** none. Pure UI layer.
- **Tests:** existing test suite (`npm run test`, `npm run type-check`) must remain green; new unit/snapshot coverage for the template layer and normalized widgets.
- **Runtime verification:** per AGENTS.md, after UI changes verify with Chrome headless — load the editor, open each card type, check for console errors and rendered markup.
