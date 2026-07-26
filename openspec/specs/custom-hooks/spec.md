# custom-hooks

## Purpose

Custom React hooks that encapsulate Redux store access (character state selection + action dispatching), theme derivation, and async trait-data loading. They replace the legacy `connect()` HOC pattern and prop-drilling used in the original class components.

## Requirements

### Requirement: useCharacter hook
The system SHALL provide a `useCharacter` custom hook that encapsulates character state selection and action dispatching from the Redux store.

#### Scenario: Returns current character by ID
- **WHEN** a component calls `useCharacter(id)` with a valid character ID
- **THEN** the hook returns the character object from the store cast matching that ID

#### Scenario: Returns null for missing id
- **WHEN** a component calls `useCharacter(null)` or `useCharacter('nonexistent')`
- **THEN** the hook returns null

#### Scenario: Dispatches characterRemove action
- **WHEN** a component calls `removeCharacter(id)` from the hook's return value
- **THEN** the hook dispatches `characterRemove({ id })` to the Redux store

#### Scenario: Dispatches characterSelect action
- **WHEN** a component calls `selectCharacter(id)` from the hook's return value
- **THEN** the hook dispatches `characterSelect({ id })` to the Redux store

#### Scenario: Dispatches characterNew action
- **WHEN** a component calls `newCharacter(payload)` from the hook's return value
- **THEN** the hook dispatches `characterNew(payload)` to the Redux store

### Requirement: useCardTheme hook
The system SHALL provide a `useCardTheme` custom hook that derives the active theme from the current character's `__theme` field.

#### Scenario: Returns character theme
- **WHEN** a component calls `useCardTheme(character)` where `character.__theme` is `'fantasy'`
- **THEN** the hook returns `'fantasy'`

#### Scenario: Returns default theme when character has no theme
- **WHEN** a component calls `useCardTheme(character)` where `character.__theme` is undefined
- **THEN** the hook returns `'core'`

### Requirement: useTraitData hook
The system SHALL provide a `useTraitData` hook that loads async data for trait selects (SFX, SQ, mods) and returns loading/error states.

#### Scenario: Returns data after successful fetch
- **WHEN** a component calls `useTraitData(url)` with a valid data URL
- **THEN** the hook returns `{ data, loading: false, error: null }` with the fetched data

#### Scenario: Returns loading state during fetch
- **WHEN** a component calls `useTraitData(url)` before the fetch completes
- **THEN** the hook returns `{ data: {}, loading: true, error: null }`

#### Scenario: Returns error on fetch failure
- **WHEN** the fetch for `useTraitData(url)` fails
- **THEN** the hook returns `{ data: {}, loading: false, error }` with the error object
