# AUDIT: 7TV Studios Casting Agency

> Project: 8tv v0.6.3 — Character sheet generator for the 7TV tabletop RPG system
> Stack: Create React App (react-scripts 5.0.1) + Redux + Bootstrap 3 + react-jsonschema-form
> Source: 7 JS files, 6 SCSS files, ~15 JSON/YAML data files
> Tests: 1 smoke test (App.test.js)
> Coverage: None configured

---

## 1. Estado Actual

### Arquitectura

La app es un SPA monolítico sin enrutador. El flujo es lineal:

```
index.js (store, locale, mount)
  └─ App.js (SplitPane layout, connect)
       ├─ Toolbar (New/Load/Download actions)
       ├─ Help (raw-loader + marked)
       ├─ CharacterEditor (react-jsonschema-form)
       │    ├─ FormWidgets (PictureWidget, IconCheckboxes, CollapseObjectField, etc.)
       │    └─ CharacterWidgets (SFXSelect, SQSelect, ModSelect, ProfileSelector)
       └─ Card (CardFront + CardBack renderers)
            └─ Ui.js (export helpers: download, PDF, Marked, Toolbar, etc.)
```

### Puntos débiles detectados

| Área | Problema | Impacto |
|------|----------|---------|
| Type safety | 0% TypeScript. JS con `/* eslint-disable */` en TODOS los archivos | Sin seguridad de tipos. Bugs silenciosos en runtime |
| Componentes | 100% class components. Mezcla de patrones (no hooks) | Código verboso. Sin efectos/estado modernos |
| Estado | Redux con action types como strings planos. Store exportado globalmente | Sin autocompletado. Propenso a typos |
| Persistencia | `redux-localstorage` (abandonado, rc5) con mergePersistedState | Sin migraciones. Sin schema versioning |
| Forms | `react-jsonschema-form` v1.8.1 (archived, no mantenido) | Sin parches de seguridad. Sin React 18 soporte |
| UI Kit | Bootstrap 3.3.7 vendored + react-bootstrap v0.33.1 | 10 años de antigüedad. Sin responsivo moderno |
| jQuery | Vendored v3.5 (solo para Bootstrap 3 JS) | Dependencia innecesaria de 87KB |
| Módulos | `require()` para assets estáticos en runtime | Sin tree-shaking. Carga síncrona |
| Markdown | `marked` + `dangerouslySetInnerHTML` sin sanitizar | XSS potencial |
| Carga de datos | `fetch()` + `require.context()` asincrono con `.bind(this)` | Callback hell. Sin manejo de errores unificado |
| Tests | 1 test obsoleto (usa `ReactDOM.render` en vez de `createRoot`) | 0 cobertura real |
| Accesibilidad | Sin aria, sin roles, sin keyboard nav | App inaccesible |
| PDF generation | jsPDF + html2canvas con `sort-by` + `chunk` (ambos abandonados) | Bug-prone. Sin testing |

---

## 2. Librerías Desactualizadas / En Riesgo

### Críticas (reemplazar o eliminar ya)

| Librería | Versión | Problema | Alternativa |
|----------|---------|----------|-------------|
| `react-bootstrap` | 0.33.1 | 8 años sin update. API obsoleta | `react-bootstrap` 2.x + Bootstrap 5 |
| `react-jsonschema-form` | 1.8.1 | Archivado. Sin soporte React 18 | `@rjsf/core` v5 + `@rjsf/validator-ajv8` |
| `redux-localstorage` | rc5 | Abandonado 2016. Sin React 18 | `redux-persist` v6 |
| `redux-localstorage-filter` | 0.1.1 | Dependencia del anterior | Eliminar al migrar a redux-persist |
| `jquery` | 3.5.0 | Soportado pero innecesario | Eliminar (Bootstrap 5 no necesita jQuery) |
| `bootstrap` (vendored) | 3.3.7 | Fin de vida. No responsivo | Eliminar (Bootstrap 5 via npm) |
| `raw-loader` | 0.5.1 | Deprecado en webpack 5 (CRA 5) | Inline con `import` o Vite assets |
| `chunk` | 0.0.2 | Abandonado. Sin types | `Array.prototype.reduce` nativo |
| `sort-by` | 1.2.0 | Abandonado | `Array.prototype.sort()` nativo |
| `clean-deep` | 3.0.2 | Dependencia trivial | Función de 5 líneas |
| `string-template` | 1.0.0 | Reemplazable por nativo | Template literals (`` ` ``) |
| `random-name` | 0.1.2 | No usado (unique-names-generator ya incluido) | Eliminar |
| `slug` | 0.9.2 | Mantenimiento mínimo | `slugify` o nativo |

### Moderadas (actualizar en el refactor)

| Librería | Versión | Subir a |
|----------|---------|---------|
| `react-redux` | 7.2.9 | 9.x |
| `redux` | 4.2.1 | 5.x |
| `@testing-library/react` | 13.4.0 | 16.x |
| `@testing-library/jest-dom` | 5.17.0 | 6.x |
| `web-vitals` | 2.1.4 | 4.x |
| `marked` | 12.0.1 | 14.x (o `marked` latest) |
| `uuid` | 9.0.1 | 11.x |
| `sass` (dev) | 1.72.0 | 1.85+ |
| `gh-pages` (dev) | 3.2.3 | 6.x |
| `react-device-detect` | 2.2.3 | 3.x |
| `react-image-crop` | 3.0.11 | 11.x |
| `@imgly/background-removal` | 1.4.5 | 1.5+ |
| `promise-queue` | 2.2.5 | Sin mantenimiento. `p-limit` o Promise nativa |
| `html2canvas` | 1.4.1 | 1.4+ sin cambios grandes |
| `coi-serviceworker` | 0.1.7 | Sin breakages |

### Dependencias muertas que eliminar

- `raw-loader` — webpack 5 asset modules lo hacen innecesario
- `random-name` — no referenciado en ningún source
- `webpack-log` (dev) — no referenciado
- `@babel/plugin-proposal-private-property-in-object` (dev) — ya incluido en CRA

---

## 3. Patrones de Diseño — Problemas y Soluciones

### 3.1 TypeScript

**Problema:** 100% de los archivos tienen `/* eslint-disable */`. Cero type checking.

**Solución:** Migrar a TypeScript progresivamente:
```ts
// Antes (Card.js:1)
/* eslint-disable */
import React from 'react'

// Después
import React from 'react';
interface CardProps {
  character: Character;
  currentCharacter: string | null;
  dispatch: React.Dispatch<ReduxAction>;
}
interface Character {
  id: string;
  name: string;
  __card: string;
  // ... campos tipados del schema
}
```

### 3.2 Componentes: Class → Hooks

**Problema:** Todos los componentes son class components. `CardFront` extiende `React.Component` con renders gigantes de 120+ líneas.

**Solución:** Migrar a componentes funcionales + hooks:

```
Patrón actual:                        Patrón target:
class CardFront extends React.Comp →  function CardFront({ character }: CardFrontProps)
  render() →                           return <>{/* JSX */}</>
  renderVehicle() {}
  renderModel() {}                    // Sacar a componentes separados:
                                      VehicleCardFront, ModelCardFront, etc.
```

**Beneficio:** Testing con hooks, custom hooks para lógica compartida, menor boilerplate.

### 3.3 Estado: Redux legacy → Redux Toolkit

**Problema:** Action types como strings, reducer manual con `switch`, store exportado globalmente, `Object.assign({}, state)` para clonar.

```js
// Actual: reducer/index.js
case "CHARACTER_UPDATE":
  state.cast = state.cast.slice().map((item) => {
    if (item.id !== action.payload.id) return item;
    return action.payload;
  })
  break;
```

**Solución:** Redux Toolkit + createSlice:

```ts
const castSlice = createSlice({
  name: 'cast',
  initialState: [] as Character[],
  reducers: {
    updateCharacter(state, action: PayloadAction<Character>) {
      const idx = state.findIndex(c => c.id === action.payload.id);
      if (idx !== -1) state[idx] = action.payload;
    },
    // ... más reducers con Immer mutability
  }
})
```

**Beneficio:** Inmutable automático (Immer), menos boilerplate, types inferidos, selectores.

### 3.4 Persistencia: redux-localstorage → redux-persist

**Problema:** `redux-localstorage` rc5 + `mergePersistedState` no maneja migraciones.

**Solución:**
```ts
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
const persistConfig = { key: 'root', storage, whitelist: ['cast', 'currentCharacter'] };
```

### 3.5 Formularios: react-jsonschema-form → @rjsf

**Problema:** `react-jsonschema-form` archivado, sin soporte React 18+, sin tipos TS.

**Solución:** Migrar a `@rjsf/core` v5 con `@rjsf/validator-ajv8`.

```ts
import Form from '@rjsf/core';
import validator from '@rjsf/validator-ajv8';
<Form schema={schema} uiSchema={uiSchema} validator={validator} onChange={handleChange} />
```

### 3.6 CSS: Bootstrap 3 + SCSS manual → CSS Modules + Tailwind/Bootstrap 5

**Problema:** Bootstrap 3 vendored. SCSS global. IDs CSS para selección (html2canvas).

**Solución** (recomendación: Bootstrap 5 via npm + SCSS modules):
- Bootstrap 5 elimina jQuery, es moderno, responsive
- Mantener SCSS para los themes de cartas (core, fantasy, pulp, etc.)
- Usar CSS Module scope para componentes, no clases globales

### 3.7 Export helpers: Mover de index.js a módulo

**Problema:** `T()`, `zip()` y el store viven en `index.js` (entry point).

**Solución:** Mover a `src/lib/i18n.js` y `src/lib/store.js`. Usar contexto React para locale.

### 3.8 Carga de datos: Promesas planas → React Query / SWR

**Problema:** `fetch()` + `.then()` + `.bind(this)` en `CharacterWidgets` para cargar SFX, SQ, mods.

**Solución:** Custom hooks con `useEffect` + `useState`, o React Query para caché.

```ts
function useSFX() {
  const [data, setData] = useState<SFX[]>([]);
  useEffect(() => {
    loadContext(SFX).then(setData).catch(console.error);
  }, []);
  return data;
}
```

### 3.9 HTML injection: Sanitizar `dangerouslySetInnerHTML`

**Problema:** `marked()` renderiza a HTML y se inyecta sin sanitizar en `Marked` (Ui.js:217) y `Help` (Ui.js:285).

**Solución:** Usar `DOMPurify` para sanitizar antes de inyectar, o migrar a `marked` con opción `sanitize` (si existe) o post-procesar.

### 3.10 Código muerto

- `reducers/index.js:116-130`: `validateState()` tiene `return state;` en línea 117 — el código debajo es muerto.
- `FormWidgets.js:225-227`: `parseTools()` solo hace `console.log(props)`.
- `App.test.js`: Usa `ReactDOM.render()` que esta deprecado desde React 18.

### 3.11 Sistema de Themes: Bundling Analysis

**Problema:** 5 temas (core, fantasy, apocalypse, eighties, pulp) importados como SCSS global. Todos se cargan siempre, aunque el usuario use solo uno. Cada tema duplica ~18-25 líneas de boilerplate estructural (colores, imágenes de fondo, secciones). 3 temas duplican el bloque de `.title strong`/`.title span` (~20 líneas). Iconos de armas duplicados en 3 sitios con diferente font-family.

**Análisis de patrones repetidos (13 identificados):**

| Patrón | Temas que lo repiten | Líneas duplicadas |
|--------|---------------------|-------------------|
| Root color + strong | 5/5 | ~3-5 c/u |
| Background front/back | 5/5 | ~6-8 c/u |
| Section header/icons color | 5/5 | ~9-12 c/u |
| `.title strong` positioning | 3/5 (fantasy, apoc, pulp) | ~8 c/u |
| `.title span` positioning | 3/5 (fantasy, apoc, pulp) | ~6 c/u |
| `.stats:after` overlay | 4/5 (fantasy, apoc, eighties, pulp) | ~10 c/u |
| Weapons icon pseudo-element | 3 sitios (card.scss, fantasy, eighties) | ~12 c/u |
| Stat value cell styling | 5/5 | ~5 c/u |

**Duplicación total estimada:** ~60-70 líneas de CSS que son estructuralmente idénticas, diferenciándose solo en valores de color o rutas de imagen.

**Solución: Self-Contained Theme Packages**

Cada tema es un **package autocontenido** con su config JS, SCSS e imágenes:

```
src/themes/
├── index.js              ← ThemeProvider, useTheme(), buildCardClassName()
├── registry.js           ← getTheme(), getAllThemes(), registerTheme()
├── types.js              ← JSDoc types (ThemeConfig, ThemeId, etc.)
├── __tests__/            ← 92 tests para registry + hooks + className builder
├── core/
│   ├── index.js          ← ThemeConfig export + import './theme.scss'
│   ├── theme.scss        ← CSS completo del tema (autocontenido)
│   └── images/           ← 2 imágenes (front/back background)
├── fantasy/
│   ├── index.js
│   ├── theme.scss
│   └── images/           ← 3 imágenes (front, back, pic mask)
├── apocalypse/
│   ├── index.js
│   ├── theme.scss
│   └── images/           ← 10 imágenes (front/back, statbox, vehicle types)
├── pulp/
│   ├── index.js
│   ├── theme.scss
│   └── images/           ← 3 imágenes (front, back, statbox)
└── eighties/
    ├── index.js
    ├── theme.scss
    └── images/           ← 8 imágenes (4 roles × front/back)
```

**Enfoque:**
1. Cada tema es un **directorio independiente** con `index.js` + `theme.scss` + `images/`
2. El `index.js` importa su SCSS como side-effect → el CSS se bundlea con el JS
3. `ThemeRegistry` importa cada tema desde su directorio, no desde archivos planos
4. `buildCardClassName()` — corrige el bug de `renderGadget` que ponía `theme` al final
5. `ThemeProvider` + `useTheme()` — contexto React para tema activo
6. El SCSS de cada tema usa `url(images/...)` relativo a su propio directorio → rutas resueltas por webpack
7. **Dynamic loading futuro:** al migrar a Vite, cada `theme.scss` se convierte en un chunk independiente (React.lazy + import() dinámico)

**Beneficios:**
- Añadir/quitar un tema = crear/eliminar un directorio. Sin tocar `card.scss` ni otros ficheros
- Cada tema incluye SOLO sus assets → sin dependencias externas a `src/assets/`
- Preparado para code-splitting real cuando se migre a Vite (Phase 5)
- `!important` residual y duplicación ~60-70 líneas se eliminarán en refactor posteriores con CSS Custom Properties
- 92 tests verifican: data integrity, estructura de directorio, hooks, className builder

**Inconsistencia detectada (corregida):** `renderGadget()` ponía `theme` AL FINAL del className. `buildCardClassName()` siempre pone `theme` primero.

---

## 4. Plan de Migración Recomendado (Fases)

### Fase 1: Fundación
1. TypeScript + tsconfig
2. Redux Toolkit + redux-persist
3. Eliminar dependencias muertas (jquery, raw-loader, chunk, sort-by, random-name, clean-deep, string-template)
4. Upgrade react-scripts → Vite (o mantener CRA pero parchear)

### Fase 2: UI Framework
5. **Theme Bundling System** — ThemeRegistry con CSS Custom Properties, eliminar duplicación SCSS, corregir bug de `renderGadget` className
6. Bootstrap 5 via npm + react-bootstrap 2.x
7. @rjsf/core v5 en CharacterEditor
8. SCSS modules para componentes nuevos

### Fase 3: Refactor de componentes
8. Migrar class → hooks (App, Toolbar, Card, etc.)
9. Crear custom hooks: `useCharacter`, `useSFX`, `useCasting`
10. Separar CardFront/CardBack en componentes por tipo (ModelCard, VehicleCard, etc.)

### Fase 4: Calidad
11. Tests unitarios con Testing Library y Vitest
12. Sanitizar marked con DOMPurify
13. Añadir accesibilidad (roles, aria, keyboard)
14. ESLint + Prettier config

### Fase 5: Build & Deploy
15. Migrar react-scripts → Vite
16. Optimizar assets (SVG sprites, lazy loading de themes)
17. CI/CD con GitHub Actions (type-check + test + build)

---

## 5. Métricas de complejidad (aproximadas)

| Métrica | Valor |
|---------|-------|
| Archivos JS fuente | 7 |
| Componentes class | 13 |
| Componentes funcionales | 5 |
| Líneas totales JS | ~1,250 |
| Action types (string) | 7 |
| Esquemas JSON | 9 |
| Test coverage | ~0% |
| Dependencias npm | 43 |
| Dependencias muertas | 5+ |
| `eslint-disable` count | 6/7 source files |
| `dangerouslySetInnerHTML` | 4 usos |
