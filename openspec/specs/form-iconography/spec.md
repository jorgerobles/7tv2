# form-iconography Specification

## Purpose

TBD - created by archiving change fase-6-design-system-rjsf. Update Purpose after archive.

## Requirements

### Requirement: bootstrap-icons dependency
The system SHALL depend on `bootstrap-icons` and import its font CSS exactly once at the application entry point.

#### Scenario: bootstrap-icons CSS imported at app root
- **WHEN** `src/index.tsx` is inspected
- **THEN** it imports `bootstrap-icons/font/bootstrap-icons.css`

#### Scenario: bootstrap-icons present in dependencies
- **WHEN** `package.json` is inspected
- **THEN** `bootstrap-icons` is listed as a dependency

### Requirement: Iconographic action buttons
The system SHALL render a `bi-*` icon alongside (or in place of) the text label on every action button in the editor form surface.

#### Scenario: PictureWidget action buttons carry icons
- **WHEN** the PictureWidget renders its Crop, Download, Remove-background, and Remove buttons
- **THEN** each button contains a `<i className="bi bi-...">` icon element

#### Scenario: Trait-select Add button carries an icon
- **WHEN** the SFX / SQ / Mod `TraitSelect` renders its Add button
- **THEN** the button contains a plus glyph (e.g. `bi-plus`)

#### Scenario: Validate submit button carries an icon
- **WHEN** the form submit button renders
- **THEN** the button contains a check or equivalent glyph (e.g. `bi-check2`)

### Requirement: Accessible icon-only buttons
The system SHALL NOT render an icon-only button without an accessible name. Every icon-only button SHALL expose a `title` or `aria-label` describing its action.

#### Scenario: Icon-only button has accessible name
- **WHEN** a button renders with an icon and no visible text label (e.g. the MiniCard "+" button)
- **THEN** the button element declares a non-empty `title` or `aria-label` attribute
