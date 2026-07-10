## ADDED Requirements

### Requirement: Vite development server
The build system SHALL provide a Vite-based dev server with sub-second HMR.

#### Scenario: Dev server starts
- **WHEN** user runs `npm run dev`
- **THEN** Vite dev server starts on port 3000 with HMR enabled
- **AND** the app loads in the browser at localhost:3000

#### Scenario: Hot module replacement works
- **WHEN** a source file is modified
- **THEN** the browser updates without full page reload

### Requirement: Production build with Vite
The build system SHALL produce optimized production bundles via `vite build`.

#### Scenario: Production build succeeds
- **WHEN** user runs `npm run build`
- **THEN** output is written to `dist/` directory
- **AND** bundles are minified and tree-shaken

### Requirement: Test runner migrated to Vitest
The build system SHALL use Vitest as the test runner, with Jest-compatible API.

#### Scenario: Tests run via Vitest
- **WHEN** user runs `npm run test`
- **THEN** Vitest runs all test files in `src/`
- **AND** all existing tests pass without code changes

#### Scenario: Vitest watch mode works
- **WHEN** user runs `npm run test -- --watch`
- **THEN** Vitest watches for file changes and re-runs affected tests

### Requirement: Static asset handling
The build system SHALL serve and bundle SCSS, images (jpg/png), YAML files, font files, and SVGs.

#### Scenario: SCSS compiles correctly
- **WHEN** a `.scss` file is imported in React components
- **THEN** Vite compiles SCSS to CSS with autoprefixing

#### Scenario: Images load from assets
- **WHEN** a component references an image from `src/assets/`
- **THEN** the image is served in dev and bundled in production

#### Scenario: YAML files load via fetch
- **WHEN** a component fetches a `.yaml` file at runtime
- **THEN** Vite serves the file as a static asset in dev and copies it to `dist/` in production

### Requirement: require.context replacement
The build system SHALL support `import.meta.glob()` as a replacement for webpack's `require.context()`.

#### Scenario: Dynamic directory imports work
- **WHEN** the app imports all files from a directory matching a pattern
- **THEN** `import.meta.glob()` returns the same structure as the previous `require.context()` calls

### Requirement: npm install without legacy-peer-deps
The build system SHALL resolve all peer dependencies without requiring `--legacy-peer-deps`.

#### Scenario: Clean npm install succeeds
- **WHEN** user runs `npm install` without flags
- **THEN** all dependencies install without peer dep conflicts
