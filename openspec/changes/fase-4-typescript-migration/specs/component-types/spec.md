## ADDED Requirements

### Requirement: Component prop interfaces
The system SHALL define TypeScript interfaces for all component props in a single file `src/types/component-props.ts`.

#### Scenario: Card component props
- **WHEN** any Card component (Card, CardFront, CardBack, ModsTable) is instantiated
- **THEN** the props SHALL be validated against a typed interface with `character: Character`, `characterId?: string`, `onChange?: Function`

#### Scenario: Toolbar component props
- **WHEN** the Toolbar component is instantiated
- **THEN** it SHALL not require any props (all state via Redux hooks)

#### Scenario: CharacterEditor component props
- **WHEN** the CharacterEditor component is instantiated
- **THEN** the props SHALL be validated against `CharacterEditorProps` with `characterId: string | null`, `onChange: (data: any) => void`

#### Scenario: Help and Rescue components
- **WHEN** Help or Rescue components are instantiated
- **THEN** they SHALL not require any props (all state via Redux hooks)

### Requirement: Shared UI component types
The system SHALL type shared UI sub-components (StatBlock, Pic, Weapons, Tags, Trait, CheckRibbon, Ratings, Title, Description, Marked, FileField).

#### Scenario: StatBlock accepts typed stats
- **WHEN** StatBlock receives `stats` prop
- **THEN** it SHALL accept `Record<string, number | string>` as the stats type

#### Scenario: Marked accepts markdown string
- **WHEN** Marked receives `md` prop
- **THEN** it SHALL accept `string` with optional `Component` and `Options` props
