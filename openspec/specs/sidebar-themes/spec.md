# sidebar-themes Specification

## Purpose

Defines selectable visual themes for the shadcn editor sidebar: the current default, a high-contrast theme and a discreet Christmas theme.

## Requirements

### Requirement: Selectable sidebar themes
The sidebar SHALL offer Default, High contrast and Christmas themes via a palette popover in the sidebar's bottom bar, and SHALL persist the chosen theme across sessions.

#### Scenario: Switch theme
- **WHEN** the user selects High contrast or Christmas in the sidebar theme picker
- **THEN** the sidebar tokens change immediately and the `data-sidebar-theme` attribute on the sidebar reflects the chosen theme

#### Scenario: Theme persists
- **WHEN** the user reloads the app after choosing a theme
- **THEN** the sidebar reopens with the same theme applied

#### Scenario: Invalid stored value
- **WHEN** the stored theme value is missing or unknown
- **THEN** the sidebar falls back to the Default theme

### Requirement: High contrast sidebar theme
The High contrast theme SHALL render a dark sidebar with near-white text, visible borders and strong focus rings so every shadcn control and editor field remains readable.

#### Scenario: Contrast theme legibility
- **WHEN** the High contrast theme is active
- **THEN** the sidebar background is near-black, text is near-white, borders and inputs are visibly outlined and buttons remain legible

### Requirement: Discreet Christmas sidebar theme
The Christmas theme SHALL use a restrained festive palette (deep pine background, warm cream text, muted red/gold accents) without festive imagery, animations or loud saturated colors.

#### Scenario: Christmas theme palette
- **WHEN** the Christmas theme is active
- **THEN** the sidebar uses the pine/cream palette with muted accents and all editor controls remain legible

### Requirement: Default sidebar theme unchanged
The Default theme SHALL preserve the current light sidebar appearance with no visual change.

#### Scenario: Default appearance
- **WHEN** the Default theme is active or no theme was stored
- **THEN** the sidebar renders with the same light background, dark text and control colors as before this change
