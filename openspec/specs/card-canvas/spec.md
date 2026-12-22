# card-canvas Specification

## Purpose

Defines the user-requested canvas presentation changes made during the fase-7 review: centered model picture, zoom and pan, and removal of the background logo watermark.

## Requirements

### Requirement: Zoom and pan on the card canvas
The card canvas SHALL let the user zoom the cards around the cursor with the wheel, zoom with explicit zoom in/out controls, reset the view, and pan by dragging the canvas, without breaking card selection, click-to-deselect or print output.

#### Scenario: Wheel zoom keeps the cursor anchored
- **WHEN** the user scrolls the wheel over a point of the canvas
- **THEN** the cards scale around that point and the zoom readout updates within the allowed 25%–300% range

#### Scenario: Button zoom and reset
- **WHEN** the user activates Zoom in, Zoom out or Reset zoom
- **THEN** the zoom changes around the canvas center or returns to 100% with no offset

#### Scenario: Drag pans without selecting
- **WHEN** the user presses and drags across the canvas and releases
- **THEN** the card view moves with the pointer and no card is selected or deselected by the drag gesture

### Requirement: Centered model card picture
The model card picture SHALL be centered in the gap between the two stat blocks instead of sitting left of center.

#### Scenario: Picture centered
- **WHEN** a model card renders its front face
- **THEN** the picture's horizontal center matches the card center (equal gaps to both stat blocks) and its vertical center matches the stat blocks' vertical center

### Requirement: Canvas background and sidebar heading
The card canvas SHALL keep the grey background with the `canvas.svg` 7TV watermark at bottom right (not printed), and the sidebar heading SHALL show `7TV Studios` prominently with `casting agency` stacked beneath it.

#### Scenario: Canvas background present
- **WHEN** the app shell renders
- **THEN** the `.canvas` area shows the grey background with the 7TV watermark at bottom right, and print output omits the background

#### Scenario: Sidebar heading stacked
- **WHEN** the sidebar renders
- **THEN** it shows the enlarged `7TV Studios` title above `casting agency`
