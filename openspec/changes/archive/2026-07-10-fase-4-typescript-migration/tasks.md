## 1. Setup and Types Foundation

- [x] 1.1 Add `src/types/component-props.ts` with interfaces for all component props (CardProps, CharacterEditorProps, ToolbarProps, etc.)
- [x] 1.2 Add ambient declarations to `src/global.d.ts` for: `require.context`, `*.yaml` modules, `!raw-loader!*` modules, `*.scss` modules, `*.json` module shape
- [x] 1.3 Remove `raw-loader` and `sort-by` from package.json dependencies

## 2. Lib and Helpers (no JSX → .ts)

- [x] 2.1 Convert `src/lib/helpers.js` → `src/lib/helpers.ts` with typed function signatures
- [x] 2.2 Extract PDF helpers from Ui.js → `src/lib/pdf-helpers.ts` with typed parameters
- [x] 2.3 Extract export helpers from Ui.js → `src/lib/export-helpers.ts` with typed parameters
- [x] 2.4 Convert `src/lib/simple-locale.js` → `src/lib/simple-locale.ts`

## 3. Hooks (.js → .ts)

- [x] 3.1 Convert `src/hooks/useCharacter.js` → `src/hooks/useCharacter.ts` with typed return value
- [x] 3.2 Convert `src/hooks/useCardTheme.js` → `src/hooks/useCardTheme.ts`
- [x] 3.3 Convert `src/hooks/useTraitData.js` → `src/hooks/useTraitData.ts` with typed state

## 4. Card.js Extraction and Conversion

- [x] 4.1 Extract shared Card helpers to `src/components/card/helpers.ts` (stripUndefinedKeys, classifyMods)
- [x] 4.2 Create `src/components/card/CardFront.tsx` with typed props and render helpers
- [x] 4.3 Create `src/components/card/CardBack.tsx` with typed props and render helpers
- [x] 4.4 Create `src/components/card/ModsTable.tsx` with typed props
- [x] 4.5 Rewrite `src/components/Card.tsx` as thin re-export wrapper + main Card component with hooks
- [x] 4.6 Delete `src/components/Card.js`

## 5. Ui.js Extraction and Conversion

- [x] 5.1 Rewrite `src/components/Ui.tsx` with only UI components (Toolbar, Help, Rescue, FileField, Marked)
- [x] 5.2 Replace `raw-loader` import in Help with `import` of HELP.md content
- [x] 5.3 Replace `sort-by` in PDF helpers with native `Array.sort()`
- [x] 5.4 Delete `src/components/Ui.js`

## 6. Remaining Components (.js → .tsx)

- [x] 6.1 Convert `src/components/App.js` → `src/components/App.tsx` with typed state selectors
- [x] 6.2 Convert `src/components/CharacterEditor.js` → `src/components/CharacterEditor.tsx` with typed Form schema
- [x] 6.3 Convert `src/components/CharacterWidgets.js` → `src/components/CharacterWidgets.tsx` with typed trait data
- [x] 6.4 Convert `src/components/FormWidgets.js` → `src/components/FormWidgets.tsx` with typed RJSF widget props

## 7. Themes (.js → .ts)

- [x] 7.1 Convert `src/themes/types.js` → `src/themes/types.ts` with ThemeConfig interface
- [x] 7.2 Convert `src/themes/registry.js` → `src/themes/registry.ts` with typed ThemeRegistry
- [x] 7.3 Convert `src/themes/index.js` → `src/themes/index.ts` with typed exports
- [x] 7.4 Convert each theme `{id}/index.js` → `{id}/index.ts` (core, fantasy, apocalypse, eighties, pulp)

## 8. Entry Point and Final Cleanup

- [x] 8.1 Convert `src/index.js` → `src/index.tsx` with proper React root typing
- [x] 8.2 Convert `src/setupTests.js` → `src/setupTests.ts`
- [x] 8.3 Run `npx tsc --noEmit` and fix all type errors (target: 0 errors)
- [x] 8.4 Run `npm run test` (all 139 tests pass)
