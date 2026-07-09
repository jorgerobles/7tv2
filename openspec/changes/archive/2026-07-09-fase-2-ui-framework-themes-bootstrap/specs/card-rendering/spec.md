## ADDED Requirements

### Requirement: Card uses ThemeProvider for image resolution
Card components SHALL use `useThemeConfig()` from the theme system to resolve theme-specific image assets.

#### Scenario: CardFront resolves background via useThemeConfig
- **WHEN** CardFront renders with a character of theme `fantasy`
- **THEN** the background style SHALL use `background-image` from `useThemeConfig('fantasy').backgrounds.front`

#### Scenario: Card renders buildCardClassName
- **WHEN** CardFront or CardBack renders any card type
- **THEN** the wrapping div SHALL use `buildCardClassName()` with theme, cardType, side, role, and type parameters
