## Context

After fase 3, the codebase is function-component based with hooks, RTK action creators, and 0 class components. However:

- 24 `.js` files remain (components, hooks, helpers, themes, entry point)
- Existing TypeScript lives only in `src/types/`, `src/store/`, `src/lib/yaml.ts`
- Dynamic `require()` calls for JSON schemas, YAML data, and raw-loader MD exist in 5 components
- `require.context()` (webpack-specific) used in CharacterWidgets.js for data loading
- Card.js is a monolithic 460-line file with 3 components + helpers mixed together
- Ui.js is 307 lines mixing PDF generation, YAML export, DOM helpers, and UI components
- Dead dependencies (`sort-by`, `raw-loader`) still referenced in code

## Goals / Non-Goals

**Goals:**
- Convert all 24 `.js` source files to `.ts`/`.tsx` with strict type annotations
- Add TypeScript interfaces for all component props via `src/types/component-props.ts`
- Extract Card.js into separate files: `CardFront.tsx`, `CardBack.tsx`, `Card.tsx`, `ModsTable.tsx`
- Extract Ui.js by separating PDF helpers → `src/lib/pdf-helpers.ts`, export helpers → `src/lib/export-helpers.ts`
- Add ambient declarations for webpack features (`require.context`, raw-loader, YAML imports)
- Remove dead `raw-loader` usage in Help component (use `fetch` + `marked` instead)
- `tsc --noEmit` passes with 0 errors
- All 139 existing tests pass
- All existing functionality preserved

**Non-Goals:**
- No behavioral changes — pure TypeScript conversion + file splitting
- No test migration (`.test.js` files stay JS for now, migrated in later phase)
- No store refactoring (already typed)
- No new features

## Decisions

1. **All components → `.tsx`, pure logic → `.ts`** — Standard convention. Files with JSX get `.tsx`, files without JSX get `.ts`.

2. **Centralize prop types in `src/types/component-props.ts`** — All component interfaces in one file for discoverability. Each interface named `<ComponentName>Props`.

3. **`require.context` → ambient declaration** — Add to `src/global.d.ts` since it's a webpack API. Same for `.yaml` module imports and `raw-loader`.

4. **Card.js extraction**: Keep a re-exporting `Card.tsx` at the old path so imports from `'./Card'` continue to work. New files in `src/components/card/`:
   ```
   src/components/card/CardFront.tsx
   src/components/card/CardBack.tsx
   src/components/card/ModsTable.tsx
   src/components/card/helpers.ts       # classifyMods, stripUndefinedKeys
   src/components/Card.tsx               # re-exports + Card wrapper
   ```

5. **Ui.js extraction**: Split into 3 files:
   ```
   src/lib/pdf-helpers.ts       # downloadCharactersAsPDF, cardGrid, chunk, etc.
   src/lib/export-helpers.ts    # downloadCharacters, downloadSingleCharacter, etc.
   src/components/Ui.tsx        # Toolbar, Help, Rescue, FileField, Marked
   ```

6. **Dead dependency removal**: Remove `raw-loader` from package.json. Replace `require("!raw-loader!../HELP.md")` with `import` and `fetch` approach or inline as string.

7. **Themes**: Each `themes/*/index.js` has identical shape. Type as `ThemeConfig` interface and convert all 5 to `.ts`.

8. **Conversion order**: Types → global.d.ts → lib files → hooks → themes → components (bottom-up dependency order)

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Dynamic `require(schema)` strings break TypeScript | Use `unknown` return type + runtime validation. Schemas are loaded from known paths within `src/data/` |
| `require.context` has no TS equivalent | Declare in global.d.ts as webpack-specific API. Alternative: migrate to `import.meta.glob` if moving to Vite later |
| `raw-loader` is dead dep but Help component depends on it | Replace with `import` of the HELP.md content directly, or use `fetch` |
| 460-line Card.js split might miss an import | Keep re-export wrapper at old path. Run tests after extraction to verify |
| `sort-by` is dead dep used in Ui.js + package.json | Remove from package.json, replace sort inline with `Array.sort()` |
| CRA TypeScript strict mode may catch 100+ errors | Use incremental strictness: `strict: true` but allow `any` during migration, then tighten |
