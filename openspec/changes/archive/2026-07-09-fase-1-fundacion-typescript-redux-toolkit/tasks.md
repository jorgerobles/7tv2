# Tasks: Fase 1 — Fundación (TypeScript + Redux Toolkit)

## 1. Setup
- [x] 1.1 Instalar dependencias: `typescript`, `@reduxjs/toolkit`, `redux-persist`, `@types/react`, `@types/react-dom`
- [x] 1.2 Crear `tsconfig.json` con strict mode
- [x] 1.3 Verificar que `npm run type-check` funciona (añadir script si es necesario)

## 2. Domain Types
- [x] 2.1 Crear `src/types/character.ts` con interfaces Character, Weapon, Trait
- [x] 2.2 Crear `src/types/store.ts` con RootState y ReduxAction
- [x] 2.3 Crear `src/types/theme.ts` con tipos de tema (re-exportar de src/themes/types.js)
- [x] 2.4 Añadir tests unitarios para tipos (type-level tests con ts-expect-error)

## 3. Redux Toolkit Store
- [x] 3.1 Crear `src/store/characterSlice.ts` con createSlice (acciones: add, update, remove, appendTrait, clear, select + legacy compat)
- [x] 3.2 Crear `src/store/index.ts` con configureStore + persistReducer (store export)
- [x] 3.3 Crear hooks tipados: `src/store/hooks.ts` (useAppDispatch, useAppSelector)
- [x] 3.4 Migrar src/index.js para usar nuevo store (Provider + PersistGate)
- [x] 3.5 Tests: store inicial, cada acción con createSlice y legacy action strings

## 4. Data Migration
- [x] 4.1 Configurar redux-persist con localStorage adapter
- [x] 4.2 Añadir migrate function: v0 (old format) → v1 (RTK format)
- [x] 4.3 Tests: migración desde estado legacy, rollback en fallo

## 5. Cleanup
- [x] 5.1 Eliminar `redux-localstorage`, `redux-localstorage-filter` de package.json
- [x] 5.2 Eliminar `src/reducers/index.js` (reemplazado por slices)
- [x] 5.3 Actualizar App.test.js para usar nuevo store
- [x] 5.4 Verificar que `npm run type-check` pasa con 0 errores
- [x] 5.5 Verificar que `npm run test` pasa 100%
