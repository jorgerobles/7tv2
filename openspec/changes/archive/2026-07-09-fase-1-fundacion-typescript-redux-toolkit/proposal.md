## Why

AUDIT.md sección 3.1-3.4 documenta que el proyecto tiene 0% TypeScript, 100% class components, Redux con action types como strings, store exportado globalmente, y `redux-localstorage` rc5 abandonado. Sin type safety, los bugs silenciosos en runtime son comunes. Sin Redux Toolkit, el boilerplate del reducer es manual y propenso a errores.

## What Changes

- **Añadir** TypeScript con `tsconfig.json` estricto
- **Migrar** Redux manual → Redux Toolkit (`createSlice`, `configureStore`)
- **Migrar** `redux-localstorage` rc5 → `redux-persist` v6
- **Migrar** `redux-logger` → configuración middleware de Redux Toolkit
- **Migrar** `reducers/index.js` a slices: `castSlice`, `currentCharacterSlice`
- **Añadir** tipos TypeScript para `Character`, `ReduxAction`, `RootState`, `AppDispatch`
- **Eliminar** `redux-localstorage-filter` (dependencia del anterior)

## Capabilities

### New Capabilities
- `type-system`: TypeScript strict mode con tipos para Character, Store, Actions
- `state-management`: Redux Toolkit + redux-persist, esquema de migraciones para localStorage

### Modified Capabilities
- `data-persistence`: Reemplazar redux-localstorage (rc5) por redux-persist v6 con migraciones
- `character-crud`: Migrar reducer switch/case a createSlice con Immer

## Impact

- **Ficheros a migrar a TS**: `src/index.js`, `src/reducers/index.js`, `src/store/`, `src/types/`
- **Nuevos ficheros**: `tsconfig.json`, `src/types/character.ts`, `src/types/store.ts`, `src/store/index.ts`, `src/store/castSlice.ts`
- **Dependencias a añadir**: `typescript`, `@reduxjs/toolkit`, `redux-persist`
- **Dependencias a eliminar**: `redux-localstorage`, `redux-localstorage-filter`
- **Breaking**: El store cambia de estructura. `redux-persist` requiere migración de localStorage. Migrar archivos .js a .ts requiere renombrar.
