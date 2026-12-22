# editor-design-system Specification

## Purpose

Defines the single visual design system, responsive workspace shell and surrounding chrome (toolbar, help, debug, casting selector) for the 7TV card editor.

## Requirements

### Requirement: Single design system without Bootstrap
The application SHALL render all editor chrome and form controls using the project's shadcn/Tailwind design system and SHALL NOT load Bootstrap CSS, Bootstrap icon fonts or Bootstrap component libraries.

#### Scenario: No Bootstrap artifacts rendered
- **WHEN** the app is built or served
- **THEN** no Bootstrap stylesheet, icon font or Bootstrap class (`btn`, `form-control`, `form-select`, `accordion`, `bi-*`) is present in the application source, loaded CSS or rendered editor DOM

#### Scenario: Bootstrap dependencies removed
- **WHEN** `package.json` dependencies are inspected
- **THEN** `bootstrap`, `react-bootstrap`, `bootstrap-icons`, `@rjsf/react-bootstrap` and `@andrewray/react-split-pane` are absent

### Requirement: Responsive resizable workspace
The workspace SHALL present the editor sidebar beside the card canvas on desktop widths and SHALL allow resizing the sidebar with the width persisted, while on viewports narrower than 768 px the editor SHALL be reachable without squeezing the canvas below usable width.

#### Scenario: Desktop resize persists
- **WHEN** the user drags the sidebar divider on a viewport at least 768 px wide and reloads
- **THEN** the sidebar reopens at the last chosen width within its allowed min/max range

#### Scenario: Small viewport opens editor as overlay
- **WHEN** the viewport is narrower than 768 px and the user opens the editor control
- **THEN** the editor is shown as an overlay/drawer over the canvas and can be dismissed to reveal the full-width canvas

#### Scenario: Canvas container preserved
- **WHEN** the workspace renders the card canvas
- **THEN** the canvas retains its `.canvas` container, click-to-deselect behavior and card rendering components, with cards wrapped in a zoom/pan stage layered around them

#### Scenario: Canvas zoom and pan
- **WHEN** the user scrolls the wheel over the canvas or drags the canvas background
- **THEN** the cards zoom around the cursor or pan respectively, the zoom controls expose zoom out, percentage readout, zoom in and reset, and a pan gesture does not select or deselect cards

### Requirement: Semantic toolbar actions
The toolbar SHALL expose New, Load YAML, Export and Reset all actions with clear hierarchy, SHALL keep all existing actions available, and SHALL require confirmation before clearing the cast.

#### Scenario: New card types remain available
- **WHEN** the user opens the New control
- **THEN** Character, Vehicle, Extended Vehicle, Unit and Gadget choices are offered and create the same card types as before

#### Scenario: Export actions grouped
- **WHEN** the user opens the Export control
- **THEN** Download as YAML, Download as Single Images and Download as PDF are offered and trigger the existing export behavior

#### Scenario: Reset all requires confirmation
- **WHEN** the user activates Reset all
- **THEN** a confirmation is requested and the cast is cleared only after the user confirms

### Requirement: Help and development-only debug
The Help control SHALL open the help content in a readable panel, and the Debug control SHALL only be rendered in development builds.

#### Scenario: Help opens
- **WHEN** the user activates Help
- **THEN** the sanitized help content is displayed and can be dismissed

#### Scenario: Debug hidden in production
- **WHEN** the app runs a production build
- **THEN** the Debug control is not rendered; in development it remains available with the data snapshot download

### Requirement: Accessible icon controls
Every icon-only control SHALL expose an accessible name via `aria-label` or visible/tooltip text, and SHALL use the design system's icon set.

#### Scenario: Icon-only buttons have names
- **WHEN** the editor DOM is inspected for buttons containing only an icon
- **THEN** each such button has a non-empty accessible name (`aria-label`, title or associated text)

### Requirement: Casting selector presentation
The casting selector SHALL display casting groups without raw data paths, SHALL keep template selection creating a character from the template, and SHALL indicate incomplete templates.

#### Scenario: Group labels humanized
- **WHEN** the casting selector lists available groups
- **THEN** group labels contain no `../data/casts/` path prefix or file extension

#### Scenario: Template selection
- **WHEN** the user chooses an entry in the casting selector
- **THEN** a new character is created from that template with the same data as before
