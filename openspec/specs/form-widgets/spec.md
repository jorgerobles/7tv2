# form-widgets Specification

## Purpose

Defines the compact domain widgets used by the character editor: statistics, weapons, scalar inputs, trait arrays, picture, icon checkboxes and helper controls.

## Requirements

### Requirement: Statistics grid widget
The `stats` object SHALL render as a compact grid of numeric inputs (3×2 on desktop, 2×3 on small viewports) with each stat's label and its schema bounds (`minimum`/`maximum`) enforced, updating the character's `stats` object.

#### Scenario: Stats edited in grid
- **WHEN** a model or vehicle editor renders `stats`
- **THEN** fight, shoot, defence, mind, body and spirit appear as six compact numeric inputs in one grid block instead of six full-width rows

#### Scenario: Bounds enforced
- **WHEN** a value outside the schema minimum/maximum is entered for a stat with bounds
- **THEN** the input restricts or flags the value, and values within bounds update `formData.stats` with the same keys as before

### Requirement: Compact weapons editor
The `weapons` array SHALL render each weapon as a compact editable row/block containing its type, attack, range, strike and effects fields with add and remove controls, preserving schema order and validation.

#### Scenario: Weapon fields in one compact block
- **WHEN** a card with a `weapons` array renders
- **THEN** each weapon's fields are grouped in one compact block rather than each field taking a separate full-width row

#### Scenario: Add and remove weapon
- **WHEN** the user adds or removes a weapon
- **THEN** the `weapons` array gains or loses an item with the same document structure as before

### Requirement: Compact scalar and numeric inputs
Short scalar fields (including `health`, `ratings`, `cost`, `play` and numeric array item fields) SHALL render with the label and a bounded-width control on one line inside their grid cell.

#### Scenario: Scalar field compact
- **WHEN** `health` or `ratings` renders in a card editor
- **THEN** its label and input share a compact layout and the input does not stretch the full sidebar width

### Requirement: Compact trait arrays
Trait arrays (`star_quality`, `special_effects`, `mods`, `models`) SHALL render as a compact list of collapsible items whose summary uses the configured template string, with the existing trait selector add control and item removal preserved.

#### Scenario: Trait item collapsible
- **WHEN** a trait array contains items
- **THEN** each item shows its template summary (e.g. `name (cost)`) and can be expanded to edit its fields

#### Scenario: Trait added from selector
- **WHEN** the user selects a trait in the selector and activates Add
- **THEN** the trait is appended to the correct array field, as before

### Requirement: Picture widget
The picture widget SHALL keep upload, crop, download, remove-background and remove actions with a compact preview and accessible icon controls.

#### Scenario: Picture actions retained
- **WHEN** the picture widget has an image
- **THEN** Crop, Download, Remove background and Remove controls are available and perform their existing actions; the preview fits the compact form width

#### Scenario: Upload without image
- **WHEN** no image is set
- **THEN** the upload control is available while image-dependent actions are disabled

### Requirement: Icon checkbox groups
Category-based icon checkboxes SHALL render as a compact grouped toggle grid using the 7TV icon glyphs and SHALL preserve the selected value objects.

#### Scenario: Toggle selects genre
- **WHEN** the user toggles an icon in the genre group
- **THEN** the corresponding category value object is added to or removed from the form value

### Requirement: Object select and collapsible object field
Object select fields SHALL present enum object options in a compact select preserving their object values, and collapsible object fields SHALL show their template summary and expand to edit the nested object.

#### Scenario: Object option selected
- **WHEN** the user chooses an option in an object select field
- **THEN** the selected object, not a stringified key, is written to the form value

#### Scenario: Collapsible object expanded
- **WHEN** a collapsed object field renders
- **THEN** its summary is visible and expanding reveals its nested fields

### Requirement: Textarea with text tools, theme select and tint slider
Long-text widgets SHALL provide the existing tap-to-insert symbol tools with a compact auto-growing textarea; the theme field SHALL be a select over available themes; the tint field SHALL be a slider showing its current value.

#### Scenario: Text tool inserts symbol
- **WHEN** the user activates a text tool while editing notes or description
- **THEN** the symbol is inserted into the textarea and the form value updates

#### Scenario: Theme selected
- **WHEN** the user picks a card theme
- **THEN** the character's `__theme` updates to the chosen theme id

#### Scenario: Tint adjusted
- **WHEN** the user moves the tint slider
- **THEN** the character's `__custom.tint` updates and the current value is shown
