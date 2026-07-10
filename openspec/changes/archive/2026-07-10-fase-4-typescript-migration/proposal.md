## Why

After fase 3, the codebase is 100% function components with hooks and RTK action creators, but remains 100% JavaScript. The existing TypeScript is limited to store types (`characterSlice.ts`, `store.ts`, `hooks.ts`) and data types (`character.ts`, `theme.ts`). All components, hooks, helpers, and themes are plain `.js` files without type safety. Converting to TypeScript catches entire classes of bugs at compile time (null refs, missing props, wrong action payloads) that runtime tests miss.

## What Changes

- **BREAKING**: Rename all `.js` source files to `.ts`/`.tsx` and add proper type annotations
- **BREAKING**: Move shared component types to `src/types/` (e.g., `CardProps`, `CharacterEditorProps`)
- Extract Card.js monolithic file into separate files per component: `CardFront.tsx`, `CardBack.tsx`, `Card.tsx`, `ModsTable.tsx`
- Extract Ui.js standalone helpers into `src/lib/` with proper types
- Remove unused dead code detected during migration (`sort-by`, `raw-loader` references, `chunk`, stale helpers)
- All existing functionality MUST be preserved — no behavioral changes

## Capabilities

### New Capabilities
- `component-types`: Typed interfaces for all component props (CardProps, CharacterEditorProps, etc.)
- `code-organization`: Split Card.js and Ui.js into single-component files with clear boundaries

### Modified Capabilities
- (none — first TypeScript phase)

## Impact

- `src/components/*.js` → `src/components/*.tsx` (all 6 component files)
- `src/hooks/*.js` → `src/hooks/*.ts` (3 hooks)
- `src/lib/*.js` → `src/lib/*.ts` (2 helpers)
- `src/themes/*.js` → `src/themes/*.ts` / `*.tsx` (9 files)
- `src/index.js` → `src/index.tsx`
- `src/setupTests.js` → `src/setupTests.ts`
- `src/global.d.ts` — expand with module declarations for `.yaml`, `.md`, `.scss` imports
- New files: `src/components/CardFront.tsx`, `src/components/CardBack.tsx`, `src/components/ModsTable.tsx` (extracted from Card.js)
- New files: `src/lib/pdf-helpers.ts`, `src/lib/export-helpers.ts` (extracted from Ui.js)
