## Context

Current codebase has 7 class components across 4 files after fase 2 migrations:

| Component | File | Lines | Legacy Patterns |
|-----------|------|-------|-----------------|
| App | App.js | 75 | class, connect HOC |
| Toolbar | Ui.js | ~45 | class, string `dispatch({type:'CHARACTER_*'})` |
| CardFront | Card.js | ~125 | class, string dispatch in parent |
| CardBack | Card.js | ~150 | class |
| Card | Card.js | ~25 | class, `connect()` HOC |
| ModsTable | Card.js | ~40 | class, fetch in componentDidMount |
| CharacterEditor | CharacterEditor.js | 92 | class, string dispatch in child ProfileSelector |
| ProfileSelector | CharacterWidgets.js | 65 | class, string `dispatch({type:'CHARACTER_NEW'})` |
| MiniCard | CharacterWidgets.js | 12 | class |
| TraitSelect / SFXSelect / SQSelect / ModSelect | CharacterWidgets.js | ~115 | class hierarchy (extends), connect HOC |
| Toolbar | Ui.js | ~40 | class, connect HOC |

Already functional: FormWidgets.js (ToolTextareaWidget, PictureWidget, etc.), Marked (Ui.js).

The RTK slice (`characterSlice.ts`) already exports named action creators (`characterNew`, `characterRemove`, `characterSelect`, `characterUpdate`, `characterAppendTrait`, `castClear`) AND handles legacy string types in `extraReducers`. The `store.ts` exports typed `useAppDispatch`/`useAppSelector` equivalents are NOT yet created — components still use raw `connect()`.

## Goals / Non-Goals

**Goals:**
- Convert all 7 class components to functional components with hooks
- Replace all `this.props.dispatch({ type: 'CHARACTER_*' })` with imported RTK action creators
- Replace `connect()` HOC with `useSelector` / `useDispatch` hooks
- Extract `useCharacter()` hook encapsulating `useSelector` + action dispatching
- Extract `useCardTheme()` hook for getting active theme from character
- Extract pure helper functions from Card render methods (`renderGadgetStats`, `renderVehicleStats`)
- Fix `Marked` component to sanitize HTML instead of raw `dangerouslySetInnerHTML`
- All existing tests pass (currently 92 theme tests + migration tests)

**Non-Goals:**
- No TypeScript conversion (files stay `.js`)
- No restructuring of Card.js into separate files (inline conversions only)
- No changes to FormWidgets.js (already functional)
- No changes to theme system (already refactored in fase 2)
- No new dependencies

## Decisions

1. **Inline conversion, no file splitting** — Convert class→function within existing files to minimize diff. Card.js stays as one file with CardFront, CardBack, Card, ModsTable as separate function components.

2. **No custom hooks file** — `useCharacter` and `useCardTheme` go in a new `src/hooks/` directory with one file per hook to keep them discoverable and independently testable.

3. **`marked`→`DOMPurify`** — Replace `dangerouslySetInnerHTML` with `DOMPurify.sanitize(marked())`. DOMPurify is already an indirect dependency via react-pdf/jsdom. If not available, add `dompurify` as explicit dep.

4. **`connect()`→hooks** — The App.js `connect(mapStateToProps, mapDispatchToProps)` converts to `useSelector` + `useDispatch` inside the component body. The `mapDispatchToProps` functions (`deselectCharacter`, `updateCharacter`) convert to local `useCallback` functions.

5. **String dispatch→action creators** — Every `this.props.dispatch({ type: 'CHARACTER_*', payload: ... })` becomes `dispatch(character*(...))`. The extraReducers in characterSlice stay as backward compat during transition, removed after verification.

6. **`getCharacterById`→`useSelector`** — The standalone helper `getCharacterById(id, cast)` in CharacterEditor.js is replaced by a selector inside the component, removing the prop-drilled `cast`.

7. **ModsTable fetch→useEffect** — `componentDidMount` with `fetch()` + `setState` becomes `useEffect` with local state via `useState`.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| `this.forceUpdate()` in Toolbar has no hook equivalent | Replace with `useState` toggle — the `forceUpdate` is already an anti-pattern |
| TraitSelect class hierarchy (SFXSelect extends TraitSelect) is fragile to convert | Convert TraitSelect to a hook `useTraitData(url)` and make subclasses simple components calling the hook |
| `connect()` wrapping a class after export (e.g., `Card = connect(...)(Card)`) may break other imports | Convert in place, keep same named export. The `export class` + `Card = connect(...)(Card)` pattern becomes `export default connect(...)(function Card(...))` → `export function Card(...)` with hooks |
| ProfileSelector uses `this.state.casting` loaded async in componentDidMount | Convert to `useEffect` + `useState`. Same behavior, no regression risk |

## Migration Plan

1. Create `src/hooks/useCharacter.js` and `src/hooks/useCardTheme.js`
2. Convert Card.js (ModsTable → function, CardFront/Back → functions, Card → function + hooks)
3. Convert CharacterEditor.js (class → function, replace getCharacterById with useSelector)
4. Convert CharacterWidgets.js (TraitSelect hierarchy → hooks, ProfileSelector → function, MiniCard → function)
5. Convert App.js (class → function, connect → hooks)
6. Convert Ui.js Toolbar (class → function, string dispatch → action creators)
7. Fix Ui.js Marked component with DOMPurify
8. Remove extraReducers legacy string handlers from characterSlice (after verification)
9. Run `npm run type-check` and `npm run test`

## Open Questions

- Should `DOMPurify` be added as explicit dependency or use the one from react-pdf/jsdom's tree? Decision: add `dompurify` explicitly.
