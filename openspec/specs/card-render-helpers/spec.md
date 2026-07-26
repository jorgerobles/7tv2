# card-render-helpers

## Purpose

Pure helper functions extracted from Card render methods to enable unit testing and reduce render-method complexity, together with sanitized HTML rendering for Markdown content (replacing raw `dangerouslySetInnerHTML`).

## Requirements

### Requirement: Card render helper functions
The system SHALL extract pure helper functions from Card render methods to enable unit testing and reduce render method complexity.

#### Scenario: renderGadgetStats computes gadget stats from character
- **WHEN** `renderGadgetStats(character)` is called with a character containing weapons, cost, and play
- **THEN** it returns an object with `play`, `cost`, `range`, `strike` keys computed from character data

#### Scenario: renderGadgetStats returns empty strings for missing weapon
- **WHEN** `renderGadgetStats(character)` is called with a character that has no weapons
- **THEN** `strike` and `range` are empty strings

#### Scenario: classifyMods groups mods by location
- **WHEN** `classifyMods(character)` is called with a character having `mods` array and `type` object
- **THEN** it returns an object grouping mods by their `location` property, plus a vehicle entry from `type`

#### Scenario: classifyMods returns empty object for no mods
- **WHEN** `classifyMods(character)` is called with a character having empty mods array
- **THEN** it returns an object with only the vehicle entry from `type`

### Requirement: Safe HTML rendering
The system SHALL render Markdown content safely, replacing raw `dangerouslySetInnerHTML` with a sanitized approach.

#### Scenario: Marked component sanitizes rendered HTML
- **WHEN** the `Marked` component renders markdown containing `<script>` tags or XSS vectors
- **THEN** the output SHALL be sanitized with no script execution possible

#### Scenario: Marked component renders valid markdown normally
- **WHEN** the `Marked` component receives valid markdown text
- **THEN** it renders the HTML output of `marked()` with standard formatting (paragraphs, emphasis, lists)

#### Scenario: Marked inline mode strips surrounding paragraph tags
- **WHEN** `Marked` is called with `Options={{ inline: true }}`
- **THEN** the output removes wrapping `<p>` tags from the rendered HTML
