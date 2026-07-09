## ADDED Requirements

### Requirement: Theme system provides CSS Custom Properties
The theme system SHALL expose CSS Custom Properties for all theme colors, backgrounds, and typography to eliminate SCSS duplication across themes.

#### Scenario: Themes define CSS Custom Properties
- **WHEN** a theme SCSS file is loaded
- **THEN** it SHALL define CSS Custom Properties on `:root` with a theme-specific prefix (e.g., `--core-text-color`, `--fantasy-bg-front`)

#### Scenario: Components consume CSS Custom Properties
- **WHEN** a component renders with a given theme
- **THEN** it SHALL use `var(--<theme>-<property>)` instead of hardcoded SCSS variables

#### Scenario: Theme switch updates CSS Custom Properties
- **WHEN** the user switches the active theme
- **THEN** the CSS Custom Properties SHALL update to reflect the new theme's values

### Requirement: ThemeProvider provides active theme context
The ThemeProvider SHALL read the active theme from the Redux store and pass it to all child components via React context.

#### Scenario: ThemeProvider wraps App
- **WHEN** App renders
- **THEN** it SHALL render inside a ThemeProvider with the active theme from `state.character.currentCharacter.__theme`
- **THEN** the default theme SHALL be `'core'` when no character is selected

#### Scenario: Cards consume theme from context
- **WHEN** CardFront or CardBack renders
- **THEN** it SHALL use `useTheme()` or `useThemeConfig()` from context instead of local `__theme` prop
