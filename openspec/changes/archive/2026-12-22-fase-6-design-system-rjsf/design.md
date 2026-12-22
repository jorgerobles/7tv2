## Context

After fases 1–5 the app is on React 18, TypeScript, Redux Toolkit, Vite, and Bootstrap 5 + `react-bootstrap` v2. The character editor uses `@rjsf/core` **v5** with the default template set (Bootstrap-3-era markup) plus five hand-written custom widgets/fields in `FormWidgets.tsx` that import deep into `@rjsf/core/lib/...`. Layered over Bootstrap 5 CSS, the mismatch produces the incoherent UI this change targets. There is **no** official Bootstrap-5 RJSF template for the v5 line — `@rjsf/react-bootstrap` is v6-only (first release `6.0.0-alpha.0`).

Constraints:
- Keep Bootstrap 5 + `react-bootstrap` v2 as the design system (fase-2 investment preserved).
- No schema / uiSchema data model changes (only optional `ui:rowClass` additions).
- React 18 already satisfies v6's React requirement.
- All four card types (model, vehicle, unit, gadget) must keep rendering and validating.

## Goals / Non-Goals

**Goals:**
- Make the character editor render coherent Bootstrap-5 markup end-to-end via an officially maintained RJSF template package.
- Introduce a real icon system and apply it consistently to every action control.
- Replace inline layout with a grid + spacing-scale system.
- Normalize the five custom widgets/fields to `react-bootstrap` v2 idioms.
- Remove unstable `/lib/` deep imports.

**Non-Goals:**
- Re-platforming to Material UI, Mantine, or any other design language. Bootstrap 5 stays.
- Redesigning `CardFront` / `CardBack` output (the printable card). Scope is the **editor form surface** only.
- Changing JSON schemas or default uiSchema semantics.
- Adding new form features (new validation rules, new fields, new card types).
- Touching the theme system (`src/themes/`) — orthogonal.

## Decisions

### Decision 1 — Upgrade RJSF v5 → v6 and adopt `@rjsf/react-bootstrap`

**Choice:** Bump `@rjsf/core`, `@rjsf/utils`, `@rjsf/validator-ajv8` to v6 and install `@rjsf/react-bootstrap`, then pass its `templates` / `widgets` to the `<Form>`.

**Alternatives considered:**
- *Stay on v5 + write ~14 custom templates (Text/Select/Checkbox/Textarea/Password/Color/Range/UpDown/AltDate widgets, String/Object/Array/AnyOf field templates, WrapIfAdditionalTemplate, FieldTemplate, ErrorListTemplate).* Rejected: high effort, permanent maintenance burden, accessibility becomes our problem.
- *Stay on v5 + force-install deprecated `@rjsf/bootstrap-4` over BS5 CSS.* Rejected: deprecated, peer-deps `react-bootstrap` v1 (conflicts with our v2), BS4 class semantics, no bug fixes.
- *Re-platform to `@rjsf/mui` (most popular theme, 188k weekly downloads).* Rejected: rips Bootstrap 5 out of the whole app, not just forms. Massive surface, design-language change, high regression risk — disproportionate to the goal.

**Rationale:** v6 is the only line with an official BS5 template; it is actively maintained (published recently), handles ArrayFieldTemplate / ObjectFieldTemplate / WrapIfAdditional out of the box, and keeps our BS5 investment intact. The v5→v6 migration is a standard major bump with a published guide.

### Decision 2 — Iconography via `bootstrap-icons`

**Choice:** Add the `bootstrap-icons` font package, import its CSS once at `src/index.tsx`, render icons as `<i className="bi bi-<name>" />`.

**Alternatives considered:**
- *`react-icons`.* Rejected: pulls an umbrella of many icon sets; larger, less coherent with BS5 visually. `bootstrap-icons` is the canonical pair for Bootstrap.
- *`lucide-react`.* Rejected: clean but a different visual language; SVG components, not font.

**Rationale:** Same visual family as Bootstrap, font-based (consistent with existing `<i className="font-7tv2-...">` usage in `IconCheckboxes`), single CSS import.

### Decision 3 — Layout via Bootstrap-5 grid + RJSF `uiSchema` row options

**Choice:** Wrap the `<Form>` in `react-bootstrap` `Row` / `Col`; use RJSF `uiSchema` `ui:rowClass` (and per-field `ui:options`) for column grouping of adjacent fields; replace inline `style={{ margin: 20 }}` with BS5 spacing utilities.

**Alternatives considered:**
- *Custom CSS grid in `editor.css`.* Rejected: reinvents the BS5 grid already shipped in fase-2.
- *Per-field fixed widths.* Rejected: brittle across the four card types.

**Rationale:** Reuses the existing grid system; `uiSchema` row options let schemas declare layout declaratively without code changes per field.

### Decision 4 — Keep custom widgets; normalize to `react-bootstrap` v2

**Choice:** Retain `PictureWidget`, `IconCheckboxes`, `ToolArrayField`, `ObjectSelectField`, `CollapseObjectField` as custom widgets/fields (they encode domain behavior — image cropping, icon taxonomies, trait arrays, object enums, collapsible sections). Rewrite their rendering to `react-bootstrap` v2 components and align with the v6 widget/field props contract.

**Alternatives considered:**
- *Replace `ObjectSelectField` / `CollapseObjectField` with template overrides from `@rjsf/react-bootstrap`.* Partially adopted where the template package already covers the pattern; custom widgets remain only where domain behavior requires it.

**Rationale:** Domain logic is valuable; only the **rendering layer** is broken. Normalizing rendering preserves behavior while fixing the look.

## Risks / Trade-offs

- **Deep-import breakage on v6** (`FormWidgets.tsx:2-6` import from `@rjsf/core/lib/components/...`) → Mitigation: rewrite these five imports to public exports (or to `@rjsf/react-bootstrap` equivalents) as the **first** task, before any other change; run `npm run type-check` immediately.
- **Custom-widget prop-contract drift between v5 and v6** (e.g. `idSchema`, `onChange` signature) → Mitigation: audit each custom widget against the v6 `FieldProps` / `WidgetProps`; exercise every card type after migration.
- **CSS regressions from pruning `editor.css`** → Mitigation: visual diff per card type; keep overrides only where the template package genuinely lacks them.
- **`@rjsf/react-bootstrap` is lower-adoption than `@rjsf/mui`** (~1.3k vs ~188k weekly downloads) → Trade-off accepted: it is the only option that preserves Bootstrap 5, and it is officially maintained by the RJSF team.
- **Major version bump mid-project** → Mitigation: scoped to the form layer; full test suite + Chrome headless runtime check (per AGENTS.md) gate the phase.

## Migration Plan

1. **Isolate the version bump.** Bump the three `@rjsf/*` packages to v6; add `@rjsf/react-bootstrap`. Run `npm run type-check` — expect failures concentrated in `FormWidgets.tsx` deep imports.
2. **Rewrite deep imports** to public exports; resolve type errors until `type-check` is green.
3. **Wire `@rjsf/react-bootstrap`** templates/widgets into `<Form>` in `CharacterEditor.tsx`; smoke-test each card type.
4. **Normalize custom widgets/fields** one at a time (`ObjectSelectField`, `CollapseObjectField`, `ToolArrayField`), running tests after each.
5. **Iconography pass** — add `bootstrap-icons`, apply to PictureWidget buttons, trait Add, Validate.
6. **Layout pass** — replace inline margins with `Row`/`Col` + spacing utilities; add `ui:rowClass` to uiSchemas where columns help.
7. **Button variant audit** — collapse to primary/secondary/danger.
8. **`editor.css` prune** — remove rules shadowed by the template package.
9. **Verification gate** — `npm run test`, `npm run type-check`, `npm run build`, then Chrome headless runtime check across all four card types.

**Rollback:** the change is contained in one feature branch and the dependency bumps are reversible by reverting the `package.json` / lockfile commit. No data migrations, no persisted-state schema changes.
