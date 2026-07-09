## ADDED Requirements

### Requirement: buildCardClassName produces consistent CSS class order
The `buildCardClassName()` function SHALL always place the theme id first in the returned className string for consistent CSS selector matching.

#### Scenario: buildCardClassName places theme first
- **WHEN** `buildCardClassName({ theme: 'fantasy', cardType: 'model', side: 'front' })` is called
- **THEN** the result SHALL start with `'fantasy'` followed by `'card model front'`

#### Scenario: buildCardClassName includes role and type
- **WHEN** role and type parameters are provided
- **THEN** they SHALL be appended in order: theme, cardType, side, role, type

#### Scenario: Empty role or type are omitted
- **WHEN** role or type is undefined or empty
- **THEN** they SHALL NOT appear in the className string
