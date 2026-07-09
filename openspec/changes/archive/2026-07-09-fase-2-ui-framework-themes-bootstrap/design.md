## Context

7TV es una SPA de React 18 con Bootstrap 3.3.7 vendored (CSS+JS+fonts+jQuery) y `react-bootstrap` v0.33.1 (8 años sin actualizar). Los componentes del formulario de edición usan `react-jsonschema-form` v1.8.1 (archived). El sistema de temas se refactorizó en `refactor/theme-bundling-system` pero los componentes existentes siguen usando la UI antigua.

Componentes que importan react-bootstrap:
- **Toolbar**: DropdownButton, MenuItem, Button, Glyphicon (w/ legacy bsSize, bsStyle props)
- **Card**: DropdownButton, MenuItem (w/ legacy eventKey API)
- **CharacterEditor**: Button (w/ legacy bsStyle prop)
- **FormWidgets**: ArrayField (from react-jsonschema-form)

Dependencias a eliminar: `jquery` (CDN vendored), `raw-loader`, `chunk`, `sort-by`, `random-name`, `clean-deep`, `string-template`

## Goals / Non-Goals

**Goals:**
- Migrar Bootstrap 3 vendored → Bootstrap 5 via npm
- Migrar `react-bootstrap` v0.33.1 → react-bootstrap 2.x con API moderna
- Migrar `react-jsonschema-form` → `@rjsf/core` v5 + `@rjsf/validator-ajv8`
- Eliminar dependencias muertas de package.json
- Eliminar jQuery (CDN + vendored)
- Eliminar `src/assets/bootstrap/` (vendored Bootstrap 3)
- CSS Custom Properties para reducir duplicación en themes SCSS

**Non-Goals:**
- NO cambiar estructura de datos de personajes
- NO migrar class components a hooks (es Fase 3)
- NO cambiar el sistema de temas (ya refactorizado)
- NO añadir TypeScript a componentes (es Fase 1, ya hecha)

## Decisions

| Decisión | Opción A | Opción B | Elegida | Razón |
|----------|----------|----------|---------|-------|
| Bootstrap version | Bootstrap 5 | Bootstrap 4.x | Bootstrap 5 | Compatible con React 18, sin jQuery, moderno |
| react-bootstrap | react-bootstrap 2.x | reactstrap | react-bootstrap 2.x | Migración directa desde v0.33, misma librería |
| Form library | @rjsf/core v5 | Mantener react-jsonschema-form | @rjsf/core v5 | Única alternativa mantenida con schema-driven forms |
| CSS theming | CSS Custom Properties | SCSS mixins | CSS Custom Properties | Elimina duplicación, runtime overrides, parity con theme system |
| jQuery removal | Eliminar CDN + vendored | Mantener jQuery | Eliminar | Bootstrap 5 no requiere jQuery, ninguna dependencia lo necesita |
| Path alias for assets | src/assets/bootstrap/ → npm | Mantener vendored | npm | Actualizable vía npm, menor bundle size |

## Risks / Trade-offs

| Riesgo | Mitigación |
|--------|------------|
| [react-bootstrap] API changes (bsSize→size, bsStyle→variant, Glyphicon→no icon component) | Mapeo sistemático: cambiar props por componente, añadir react-icons si necesario |
| [@rjsf] Form API changes (widgets/fields structure) | Documentar diferencias, migrar widgets uno por uno |
| [Bootstrap 5] Dropdown/Button HTML/CSS changes | Verificar visualmente cada componente después del cambio |
| [Breaking] Existing localStorage data incompatible | Ya migrado en Fase 1 con redux-persist |
| [CSS] Glyphicons removed in Bootstrap 5 | Reemplazar por iconos de 7tv2-core.css (ya existen) |

## Migration Plan

1. Instalar `bootstrap@5`, `react-bootstrap@2`, `@rjsf/core`, `@rjsf/validator-ajv8`
2. Eliminar dependencias muertas de package.json
3. Importar Bootstrap 5 CSS en index.js (reemplazar vendor imports)
4. Eliminar `src/assets/bootstrap/` directory
5. Eliminar jQuery CDN reference de index.html
6. Migrar Toolbar.js: bsSize→size, bsStyle→variant, Glyphicon→icon spans
7. Migrar Card.js: DropdownButton/MenuItem props modernas
8. Migrar CharacterEditor.js: Button props + Form→@rjsf/Form
9. Migrar FormWidgets.js: ArrayField path update
10. Añadir CSS Custom Properties para themes
11. Tests: verificar que componentes renderizan sin errores
