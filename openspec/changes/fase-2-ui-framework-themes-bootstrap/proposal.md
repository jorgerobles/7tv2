## Why

AUDIT.md sección 3.11 detectó que los 5 temas CSS duplicaban ~60-70 líneas de boilerplate estructural (colores, fondos, iconos). Además el sistema anterior dependía de Bootstrap 3.3.7 vendored con jQuery, `react-bootstrap` v0.33.1 (8 años sin update), y `react-jsonschema-form` archivado. Esto impide usar React 18 features, añade debt técnico, y hace que añadir un nuevo tema requiera tocar 4+ archivos.

El refactor a temas autocontenidos ya está hecho (branch `refactor/theme-bundling-system`). Esta fase completa la migración del UI framework y extiende el sistema de temas.

## What Changes

- **Completar** migración de Bootstrap 3 vendored + jQuery → Bootstrap 5 via npm
- **Migrar** `react-bootstrap` v0.33.1 → react-bootstrap 2.x
- **Migrar** `react-jsonschema-form` v1.8.1 (archived) → `@rjsf/core` v5 + `@rjsf/validator-ajv8`
- **Extender** ThemeRegistry con CSS Custom Properties para eliminar duplicación restante en SCSS
- **Implementar** `ThemeProvider` en App.js para pasar tema activo a Cards
- **Migrar** Card.js a `buildCardClassName()` para corregir bug de renderGadget
- **Eliminar** dependencias muertas: `jquery`, `raw-loader`, `chunk`, `sort-by`, `random-name`, `clean-deep`, `string-template`
- **Actualizar** `react-bootstrap` imports en Toolbar, Card, CharacterWidgets, FormWidgets

## Capabilities

### New Capabilities
- `theme-system`: Sistema de temas autocontenido con ThemeRegistry, ThemeProvider, useTheme(), CSS Custom Properties
- `card-class-name-builder`: buildCardClassName() que garantiza orden consistente de clases CSS (theme primero)

### Modified Capabilities
- `character-editor`: Reemplazar react-jsonschema-form por @rjsf/core v5
- `ui-toolkit`: Migrar de Bootstrap 3 + react-bootstrap 0.33 a Bootstrap 5 + react-bootstrap 2.x
- `card-rendering`: Usar ThemeProvider + useThemeConfig para resolver assets de imágenes por tema

## Impact

- **Ficheros a modificar**: `src/components/App.js`, `src/components/Card.js`, `src/components/CharacterEditor.js`, `src/components/Toolbar.js`, `src/components/FormWidgets.js`, `src/components/CharacterWidgets.js`, `src/index.js`
- **Ficheros a eliminar**: `src/assets/bootstrap/` (directorio entero), referencias a jQuery
- **Dependencias a añadir**: `bootstrap@5`, `react-bootstrap@2`, `@rjsf/core`, `@rjsf/validator-ajv8`
- **Dependencias a eliminar**: `jquery`, `raw-loader`, `chunk`, `sort-by`, `random-name`, `clean-deep`, `string-template`
- **Breaking**: `npm install` requerido. Componentes con `react-bootstrap` pueden necesitar cambios de API. `react-jsonschema-form` tiene API diferente a `@rjsf/core`.
