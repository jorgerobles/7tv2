## Context

El proyecto es 100% JavaScript sin tipado. El store Redux se construye manualmente con `createStore`, action types como strings planos, y `redux-localstorage` rc5 para persistencia. El export global del store (`index.js:48`) permite mutaciones desde cualquier parte.

`reducers/index.js` usa `Object.assign({}, state)` para clonar — propenso a errores de inmutabilidad. `validateState()` tiene un `return state;` en línea 117 que deja 13 líneas de código muerto debajo.

## Goals / Non-Goals

**Goals:**
- TypeScript strict mode en toda la app
- Redux Toolkit con createSlice + Immer para inmutabilidad automática
- redux-persist v6 para persistencia con migraciones
- Store tipado con RootState, AppDispatch, TypedUseSelectorHook
- Action types autogenerados por createSlice
- Tests actualizados para el nuevo store

**Non-Goals:**
- NO migrar component render methods todavía (eso es Fase 3)
- NO cambiar la estructura de datos de los personajes
- NO refactorizar la lógica de negocio

## Decisions

| Decisión | Opción A | Opción B | Elegida | Razón |
|----------|----------|----------|---------|-------|
| Estado | Redux Toolkit | Zustand | RTK | Ya usa Redux, migración incremental |
| Persistencia | redux-persist v6 | zustand/middleware | redux-persist | Compatible con RTK, esquema de migraciones |
| Store export | hook useAppDispatch/useAppSelector | store global tipado | Hooks | Encapsulación, testeabilidad |
| Migración localStorage | Schema versioning manual | redux-persist migrate | redux-persist migrate | Built-in, probado |

## Risks / Trade-offs

| Riesgo | Mitigación |
|--------|------------|
| [TS Migration blocking] Archivos .js → ..ts rompe imports | Migrar gradualmente, mantener .js coexistiendo |
| [redux-persist] Datos existentes en localStorage incompatibles | Añadir migrate con transform de estado antiguo a nuevo |
| [Breaking] Store structure cambia | Versión de schema + migración obligatoria al primer load |

## Migration Plan

1. Instalar dependencias: `typescript`, `@reduxjs/toolkit`, `redux-persist`, `@types/react`, `@types/react-dom`
2. Crear `tsconfig.json` con strict mode
3. Crear `src/types/character.ts`, `src/types/store.ts`
4. Crear `src/store/castSlice.ts`, `src/store/currentCharacterSlice.ts`
5. Crear `src/store/index.ts` con configureStore + persistReducer
6. Migrar `src/index.js` → `src/index.tsx` (ajustar imports)
7. Migrar `src/reducers/index.js` → eliminar (reemplazado por slices)
8. Añadir setup de migración en redux-persist
9. Actualizar tests del store
10. Renombrar archivos .js a .ts progresivamente (Fase 3+)
