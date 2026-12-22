# Spec Delta

## Purpose

Defines the compact, responsive layout and section organization of the character editor form across all card types.

## ADDED Requirements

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
