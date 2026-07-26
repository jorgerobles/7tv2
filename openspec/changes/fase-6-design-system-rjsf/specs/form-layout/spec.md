## ADDED Requirements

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
