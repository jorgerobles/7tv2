# form-template-system Specification

## Purpose

TBD - created by archiving change fase-6-design-system-rjsf. Update Purpose after archive.

## Requirements

### Requirement: Bootstrap-5 template rendering for default widgets
The system SHALL render every default RJSF widget, field, array template, object template, and error list through the `@rjsf/react-bootstrap` template package, so that form controls emit Bootstrap-5 markup (e.g. `form-select` on selects, not the Bootstrap-3 `form-control`).

#### Scenario: Default select renders as Bootstrap-5 form-select
- **WHEN** the editor renders a schema property backed by the default select widget
- **THEN** the rendered `<select>` element carries the Bootstrap-5 `form-select` class (not `form-control`)

#### Scenario: Default text input renders as Bootstrap-5 form-control
- **WHEN** the editor renders a schema property backed by the default text widget
- **THEN** the rendered `<input>` element carries the Bootstrap-5 `form-control` class

#### Scenario: Repeatable arrays use the Bootstrap-5 ArrayFieldTemplate
- **WHEN** the editor renders a schema property of type array (e.g. SFX, SQ, mods)
- **THEN** the array renders via `@rjsf/react-bootstrap`'s `ArrayFieldTemplate` with Bootstrap-5 button and layout styling

### Requirement: RJSF major-version upgrade
The system SHALL depend on `@rjsf/core`, `@rjsf/utils`, and `@rjsf/validator-ajv8` at v6, and on `@rjsf/react-bootstrap` as the template package.

#### Scenario: No v5 RJSF packages remain
- **WHEN** `package.json` and the lockfile are inspected
- **THEN** none of `@rjsf/core`, `@rjsf/utils`, `@rjsf/validator-ajv8` resolve to a v5 release, and `@rjsf/react-bootstrap` is present at v6

### Requirement: Stable public package imports
The system SHALL NOT import from `@rjsf/core/lib/...` deep paths. All RJSF imports SHALL use the package's public exports or the equivalents provided by `@rjsf/react-bootstrap`.

#### Scenario: No deep /lib/ imports in FormWidgets
- **WHEN** `src/components/FormWidgets.tsx` is inspected
- **THEN** no import statement references `@rjsf/core/lib/components/...`

### Requirement: Custom widgets normalized to react-bootstrap
The system SHALL render its custom widgets and fields using `react-bootstrap` v2 components rather than raw HTML elements carrying legacy Bootstrap class names.

#### Scenario: ObjectSelectField uses Form.Select
- **WHEN** `ObjectSelectField` renders an enum-of-objects property
- **THEN** the control is a `react-bootstrap` `Form.Select` component (no raw `<select className="form-control">`)

#### Scenario: CollapseObjectField uses Accordion
- **WHEN** `CollapseObjectField` renders a collapsible object section
- **THEN** the section is a `react-bootstrap` `Accordion` (no raw `<details>` / `<summary>` elements)

### Requirement: Semantic button-variant policy
The system SHALL apply button variants from a constrained semantic palette: `primary` for the main affirmative action, `secondary` for neutral actions, and `danger` for destructive or validation actions. Variants `info`, `success`, and `warning` SHALL NOT be used unless they convey a specific semantic meaning.

#### Scenario: Destructive action uses danger variant
- **WHEN** a button triggers an irreversible or destructive action (e.g. crop, remove)
- **THEN** the button uses `variant="danger"`

#### Scenario: Primary submit uses primary variant
- **WHEN** the form submit button ("Validate") renders
- **THEN** the button uses `variant="primary"` (not `danger`)

### Requirement: Form behavior preserved across card types
The system SHALL preserve existing form behavior for every character card type after the template migration.

#### Scenario: All card types render and validate
- **WHEN** each card type (model, vehicle, unit, gadget) is opened in the editor and submitted
- **THEN** the form renders without console errors and produces the same submitted formData shape as before the migration
