# Tasks: Fase 1 — Fundación (TypeScript + Redux Toolkit)

## 1. Setup
- [ ] 1.1 Instalar dependencias: `typescript`, `@reduxjs/toolkit`, `redux-persist`, `@types/react`, `@types/react-dom`
- [ ] 1.2 Crear `tsconfig.json` con strict mode
- [ ] 1.3 Verificar que `npm run type-check` funciona (añadir script si es necesario)

## 2. Domain Types
- [ ] 2.1 Crear `src/types/character.ts` con interfaces Character, Weapon, Trait
- [ ] 2.2 Crear `src/types/store.ts` con RootState y ReduxAction
- [ ] 2.3 Crear `src/types/theme.ts` con tipos de tema (re-exportar de src/themes/types.js)
- [ ] 2.4 Añadir tests unitarios para tipos (type-level tests con ts-expect-error)

## 3. Redux Toolkit Store
- [ ] 3.1 Crear `src/store/castSlice.ts` con createSlice (acciones: add, update, remove, appendTrait, clear)
- [ ] 3.2 Crear `src/store/currentCharacterSlice.ts` con createSlice (acciones: select)
- [ ] 3.3 Crear `src/store/index.ts` con configureStore + persistReducer
- [ ] 3.4 Crear hooks tipados: `src/store/hooks.ts` (useAppDispatch, useAppSelector)
- [ ] 3.5 Migrar src/index.js a src/index.tsx con nuevo store
- [ ] 3.6 Tests: store inicial, cada acción, persistencia

## 4. Data Migration
- [ ] 4.1 Configurar redux-persist con localStorage adapter
- [ ] 4.2 Añadir migrate function: v0 (old format) → v1 (RTK format)
- [ ] 4.3 Tests: migración desde estado legacy, rollback en fallo

## 5. Cleanup
- [ ] 5.1 Eliminar `redux-localstorage`, `redux-localstorage-filter` de package.json
- [ ] 5.2 Eliminar `src/reducers/index.js` (reemplazado por slices)
- [ ] 5.3 Actualizar App.test.js para usar nuevo store
- [ ] 5.4 Verificar que `npm run type-check` pasa con 0 errores
- [ ] 5.5 Verificar que `npm run test` pasa 100%
