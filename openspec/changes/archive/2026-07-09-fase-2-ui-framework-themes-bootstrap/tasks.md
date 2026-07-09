# Tasks: Fase 2 — UI Framework + Theme System

## 1. Setup

- [x] 1.1 Instalar dependencias: `bootstrap@5`, `react-bootstrap@2`, `@rjsf/core`, `@rjsf/validator-ajv8`
- [x] 1.2 Verificar dependencias muertas: `jquery`, `chunk`, `random-name`, `clean-deep` ya eliminadas. `sort-by`, `string-template`, `raw-loader` aún en uso (se mantienen para esta fase)

## 2. Bootstrap 5 Migration

- [x] 2.1 Importar Bootstrap 5 CSS en `src/index.js` (reemplazar imports de `src/assets/bootstrap/css/`)
- [x] 2.2 Eliminar jQuery CDN de `public/index.html`
- [x] 2.3 Eliminar directorio `src/assets/bootstrap/` (vendored Bootstrap 3)

## 3. react-bootstrap v2 Migration

- [x] 3.1 Migrar `src/components/Toolbar.js`: bsStyle→variant, bsSize→size, Glyphicon→icon spans, MenuItem→Dropdown.Item
- [x] 3.2 Migrar `src/components/Card.js`: DropdownButton props modernas, MenuItem→Dropdown.Item
- [x] 3.3 Migrar `src/components/CharacterEditor.js`: Button bsStyle→variant
- [x] 3.4 Migrar `src/components/CharacterWidgets.js + FormWidgets.js`: react-bootstrap imports actualizados

## 4. @rjsf Migration

- [x] 4.1 Migrar `src/components/CharacterEditor.js`: Form de react-jsonschema-form → @rjsf/core + @rjsf/validator-ajv8
- [x] 4.2 Asegurar que todos los widgets y fields custom funcionan con @rjsf v5

## 5. CSS Custom Properties

- [x] 5.1 Añadir CSS Custom Properties en cada theme SCSS (colores, backgrounds, tipografía)

## 6. Tests

- [x] 6.1 Verificar que compila sin errores (webpack compiled successfully, no issues found)
- [x] 6.2 Verificar que `npm run test` pasa 100%
- [x] 6.3 Verificar que `npm run type-check` pasa con 0 errores
