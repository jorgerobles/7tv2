# form-layout Specification

## Purpose

Defines the compact, responsive layout and section organization of the character editor form across all card types.

## Requirements

### Requirement: Compact multi-column field grid
The editor SHALL lay out fields in a 12-column responsive grid, SHALL place short scalar fields two per row by default, and SHALL give full width to tall fields (multiline text, arrays, image, icon groups, statistics, weapons).

#### Scenario: Paired short fields sit in one row
- **WHEN** a card editor renders adjacent short fields such as `name` and `profile`, or `role` and `type`
- **THEN** those fields occupy half-width columns on desktop widths and appear on the same row

#### Scenario: Tall fields take full width
- **WHEN** a card editor renders a textarea, trait array, picture widget, icon checkbox group or statistics widget
- **THEN** that field occupies the full row width

#### Scenario: Declared grid options honored
- **WHEN** a uiSchema declares `ui:options.grid` column widths for fields
- **THEN** each field's column span follows the declared width (falling back to the compact default for undeclared fields)

#### Scenario: Single column on small viewports
- **WHEN** the editor is rendered on a viewport narrower than 768 px
- **THEN** fields stack in a single column with no horizontal overflow

### Requirement: No Bootstrap layout leftovers
The editor layout SHALL NOT rely on Bootstrap grid classes, flex hacks overriding form groups per field, or inline margin styles for outer spacing.

#### Scenario: Form groups not forced full-row
- **WHEN** the rendered editor markup is inspected
- **THEN** form groups are not styled as full-width flex rows by a global `fieldset .form-group` rule, and outer spacing comes from design-system spacing utilities

### Requirement: Grouped form sections
The editor SHALL group fields into coherent sections according to the card's `ui:order`, SHALL show sections in a compact navigable form (tabs or collapsible sections), and SHALL surface validation errors so the offending field can be reached.

#### Scenario: Fields ordered into sections
- **WHEN** a card type editor opens
- **THEN** its fields appear grouped in sections following `ui:order`, with a default open section so the form is not an undifferentiated scroll

#### Scenario: Validation error reachable
- **WHEN** a form value violates the JSON schema after editing
- **THEN** the error is displayed and activating the error or its path reveals the section and field containing it

### Requirement: Grid-based form container
The system SHALL lay out the character editor form using the Bootstrap-5 grid (`react-bootstrap` `Row` / `Col`) and SHALL NOT use inline `style` declarations for outer form margins.

#### Scenario: CharacterEditor wraps Form in grid container
- **WHEN** `CharacterEditor.tsx` renders the `<Form>`
- **THEN** the Form is wrapped in a Bootstrap-5 grid container (`Container` / `Row` / `Col`) rather than a `<div style={{ margin: 20 }}>`

#### Scenario: No inline margin styles in CharacterEditor
- **WHEN** `src/components/CharacterEditor.tsx` is inspected
- **THEN** no element uses `style={{ margin: ... }}`

### Requirement: Declarative column layout via uiSchema
The system SHALL support grouping adjacent fields into grid columns declaratively via RJSF `uiSchema` options (e.g. `ui:rowClass` or per-field `ui:options`), so that schemas describe layout without code changes per field.

#### Scenario: Adjacent fields share a row
- **WHEN** a uiSchema declares a row grouping for two adjacent fields
- **THEN** the two fields render in the same Bootstrap-5 `Row`, each in its own `Col`

### Requirement: Spacing via Bootstrap utilities
The system SHALL separate form groups using Bootstrap-5 spacing utilities (e.g. `g-3`, `mb-3`) instead of ad-hoc CSS margins.

#### Scenario: Form groups separated by utility classes
- **WHEN** the rendered editor form is inspected
- **THEN** vertical spacing between form groups is produced by Bootstrap-5 spacing utility classes, not by inline styles or bespoke CSS margins
