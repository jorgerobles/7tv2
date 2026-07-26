## Why

The codebase is 100% class components with legacy Redux patterns (string action types, global dispatch). After migrating to React 18 + RTK in fase 1 and Bootstrap 5 + @rjsf v5 in fase 2, the remaining class components are inconsistent with modern React practices and prevent leveraging hooks for cleaner state management and code reuse.

## What Changes

- Convert CardFront, CardBack, Card, MiniCard from class components to functional components with hooks
- Replace `this.props.dispatch({ type: 'STRING' })` with imported action creators from characterSlice
- Extract reusable custom hooks: `useCharacter()`, `useCardTheme()`
- Extract helper functions: `renderGadgetStats()`, `renderVehicleStats()` from render methods
- Fix `dangerouslySetInnerHTML` with `marked()` in Marked component to use a safe renderer
- Remove unused legacy Redux connect wrappers

## Capabilities

### New Capabilities
- `custom-hooks`: Custom React hooks (useCharacter, useCardTheme) extracted from component logic
- `card-render-helpers`: Pure helper functions for card rendering (gadget stats, vehicle stats)

### Modified Capabilities
- (none — first spec-driven phase with new capabilities)

## Impact

- `src/components/Card.js` — major refactor (CardFront, CardBack, Card classes to functions)
- `src/components/CharacterWidgets.js` — MiniCard refactor
- `src/store/characterSlice.js` — may need named export additions for action creators
- `src/components/CharacterEditor.js` — if it still uses legacy connect pattern
- `src/components/FormWidgets.js` — if it uses legacy connect
