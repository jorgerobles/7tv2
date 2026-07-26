## 1. Custom Hooks

- [x] 1.1 Create `src/hooks/useCharacter.js` — wraps `useSelector` + `useDispatch` for character state and actions (characterNew, characterRemove, characterSelect, characterUpdate)
- [x] 1.2 Create `src/hooks/useCardTheme.js` — derives active theme from `character.__theme` with `'core'` fallback
- [x] 1.3 Create `src/hooks/useTraitData.js` — async data fetching hook with loading/error states for trait selects

## 2. Card.js — Class to Function Components

- [x] 2.1 Convert `ModsTable` class to function component with `useState` + `useEffect` for fetch
- [x] 2.2 Extract `classifyMods()` as pure helper function from ModsTable
- [x] 2.3 Convert `CardFront` class to function component using `useCharacter` / `useCardTheme` hooks
- [x] 2.4 Convert `CardBack` class to function component using `useCharacter` / `useCardTheme` hooks
- [x] 2.5 Convert `Card` class to function component using `useDispatch` + action creators, remove `connect()` HOC

## 3. CharacterEditor.js — Class to Function

- [x] 3.1 Convert `CharacterEditor` class to function component with `useSelector` for character lookup
- [x] 3.2 Replace `getCharacterById` prop-drill with inline `useSelector` selector

## 4. CharacterWidgets.js — Class to Function

- [x] 4.1 Convert `TraitSelect` class hierarchy to function component using `useTraitData` hook
- [x] 4.2 Convert `SFXSelect`, `SQSelect`, `ModSelect` to simple wrapper components, remove `connect()` HOC
- [x] 4.3 Convert `ProfileSelector` class to function component with `useCharacter` hook + local state via `useState`
- [x] 4.4 Convert `MiniCard` class to function component

## 5. App.js — Class to Function

- [x] 5.1 Convert `App` class to function component with `useSelector` + `useDispatch` hooks
- [x] 5.2 Replace `connect()` HOC with inline hooks, remove react-redux connect import

## 6. Ui.js Toolbar — Class to Function

- [x] 6.1 Convert `Toolbar` class to function component using `useDispatch` + action creators
- [x] 6.2 Replace `this.state.status` + `this.forceUpdate()` with `useState` hook
- [x] 6.3 Remove `connect()` HOC, replace with `useSelector` for cast

## 7. Safe HTML Rendering

- [x] 7.1 Add `dompurify` dependency to package.json
- [x] 7.2 Update `Marked` component to sanitize output with `DOMPurify.sanitize()`

## 8. Cleanup

- [x] 8.1 Remove legacy string action type handlers from `extraReducers` in characterSlice.ts
- [x] 8.2 Run `npm run type-check` (0 errors)
- [x] 8.3 Run `npm run test` (all tests pass)
