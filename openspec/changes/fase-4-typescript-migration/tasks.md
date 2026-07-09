## 1. Setup and Types Foundation

- [ ] 1.1 Add `src/types/component-props.ts` with interfaces for all component props (CardProps, CharacterEditorProps, ToolbarProps, etc.)
- [ ] 1.2 Add ambient declarations to `src/global.d.ts` for: `require.context`, `*.yaml` modules, `!raw-loader!*` modules, `*.scss` modules, `*.json` module shape
- [ ] 1.3 Remove `raw-loader` and `sort-by` from package.json dependencies

## 2. Lib and Helpers (no JSX → .ts)

- [ ] 2.1 Convert `src/lib/helpers.js` → `src/lib/helpers.ts` with typed function signatures
- [ ] 2.2 Extract PDF helpers from Ui.js → `src/lib/pdf-helpers.ts` with typed parameters
- [ ] 2.3 Extract export helpers from Ui.js → `src/lib/export-helpers.ts` with typed parameters
- [ ] 2.4 Convert `src/lib/simple-locale.js` → `src/lib/simple-locale.ts`

## 3. Hooks (.js → .ts)

- [ ] 3.1 Convert `src/hooks/useCharacter.js` → `src/hooks/useCharacter.ts` with typed return value
- [ ] 3.2 Convert `src/hooks/useCardTheme.js` → `src/hooks/useCardTheme.ts`
- [ ] 3.3 Convert `src/hooks/useTraitData.js` → `src/hooks/useTraitData.ts` with typed state

## 4. Card.js Extraction and Conversion

- [ ] 4.1 Extract shared Card helpers to `src/components/card/helpers.ts` (stripUndefinedKeys, classifyMods)
- [ ] 4.2 Create `src/components/card/CardFront.tsx` with typed props and render helpers
- [ ] 4.3 Create `src/components/card/CardBack.tsx` with typed props and render helpers
- [ ] 4.4 Create `src/components/card/ModsTable.tsx` with typed props
- [ ] 4.5 Rewrite `src/components/Card.tsx` as thin re-export wrapper + main Card component with hooks
- [ ] 4.6 Delete `src/components/Card.js`

## 5. Ui.js Extraction and Conversion

- [ ] 5.1 Rewrite `src/components/Ui.tsx` with only UI components (Toolbar, Help, Rescue, FileField, Marked)
- [ ] 5.2 Replace `raw-loader` import in Help with `import` of HELP.md content
- [ ] 5.3 Replace `sort-by` in PDF helpers with native `Array.sort()`
- [ ] 5.4 Delete `src/components/Ui.js`

## 6. Remaining Components (.js → .tsx)

- [ ] 6.1 Convert `src/components/App.js` → `src/components/App.tsx` with typed state selectors
- [ ] 6.2 Convert `src/components/CharacterEditor.js` → `src/components/CharacterEditor.tsx` with typed Form schema
- [ ] 6.3 Convert `src/components/CharacterWidgets.js` → `src/components/CharacterWidgets.tsx` with typed trait data
- [ ] 6.4 Convert `src/components/FormWidgets.js` → `src/components/FormWidgets.tsx` with typed RJSF widget props

## 7. Themes (.js → .ts)

- [ ] 7.1 Convert `src/themes/types.js` → `src/themes/types.ts` with ThemeConfig interface
- [ ] 7.2 Convert `src/themes/registry.js` → `src/themes/registry.ts` with typed ThemeRegistry
- [ ] 7.3 Convert `src/themes/index.js` → `src/themes/index.ts` with typed exports
- [ ] 7.4 Convert each theme `{id}/index.js` → `{id}/index.ts` (core, fantasy, apocalypse, eighties, pulp)

## 8. Entry Point and Final Cleanup

- [ ] 8.1 Convert `src/index.js` → `src/index.tsx` with proper React root typing
- [ ] 8.2 Convert `src/setupTests.js` → `src/setupTests.ts`
- [ ] 8.3 Run `npx tsc --noEmit` and fix all type errors (target: 0 errors)
- [ ] 8.4 Run `npm run test` (all 139 tests pass)
