## ADDED Requirements

### Requirement: Card.js extraction
The system SHALL split the monolithic Card.js file into separate component files under `src/components/card/`.

#### Scenario: CardFront extracted to separate file
- **WHEN** `./card/CardFront.tsx` is imported
- **THEN** it SHALL export a `CardFront` function component with `CardFrontProps` interface

#### Scenario: CardBack extracted to separate file
- **WHEN** `./card/CardBack.tsx` is imported
- **THEN** it SHALL export a `CardBack` function component with `CardBackProps` interface

#### Scenario: ModsTable extracted to separate file
- **WHEN** `./card/ModsTable.tsx` is imported
- **THEN** it SHALL export a `ModsTable` function component with `ModsTableProps` interface and a `classifyMods` helper function

#### Scenario: Card re-exports all sub-components
- **WHEN** `./Card.tsx` is imported
- **THEN** it SHALL re-export `CardFront`, `CardBack`, `ModsTable` AND export the main `Card` component

### Requirement: Ui.js extraction
The system SHALL split Ui.js by separating PDF helpers and export helpers from UI components.

#### Scenario: PDF helpers extracted to lib/pdf-helpers.ts
- **WHEN** `../lib/pdf-helpers.ts` is imported
- **THEN** it SHALL export `downloadCharactersAsPDF`, `cardGrid`, `cardCuts`, `cardFactor`, `chunk`, `dottedLine`

#### Scenario: Export helpers extracted to lib/export-helpers.ts
- **WHEN** `../lib/export-helpers.ts` is imported
- **THEN** it SHALL export `downloadCharacters`, `downloadSingleCharacter`, `downloadCharactersAsImages`, `loadCharacter`

### Requirement: Global type declarations
The system SHALL add ambient type declarations for webpack-specific features used by the codebase.

#### Scenario: require.context is typed
- **WHEN** `require.context()` is called
- **THEN** TypeScript SHALL recognize the return type as `__WebpackModuleApi.RequireContext`

#### Scenario: YAML imports are typed
- **WHEN** `require('../data/*.yaml')` is called
- **THEN** TypeScript SHALL recognize the return type as `any`

#### Scenario: raw-loader module is declared
- **WHEN** `require("!raw-loader!../*.md")` is used (legacy)
- **THEN** TypeScript SHALL NOT produce a module error for the raw-loader prefix

### Requirement: Dead dependency removal
The system SHALL remove unused dependencies identified during TypeScript migration.

#### Scenario: raw-loader import replaced
- **WHEN** Help component renders HELP.md content
- **THEN** it SHALL use `import` or `fetch` instead of `require("!raw-loader!...")`

#### Scenario: sort-by usage replaced
- **WHEN** `downloadCharactersAsPDF` sorts cast items
- **THEN** it SHALL use native `Array.sort()` instead of `sort-by` library
