## Why

Create React App (CRA) is deprecated and unmaintained. `react-scripts 5` has known peer dependency conflicts requiring `--legacy-peer-deps`, slow dev server startup (>20s), and no support for modern bundler features. Vite provides sub-second HMR, faster builds, native TypeScript/ESM support, and an actively maintained ecosystem.

## What Changes

- Replace `react-scripts` with `vite` + `@vitejs/plugin-react`
- Replace CRA-specific configurations with Vite equivalents:
  - `PUBLIC_URL` → Vite `base` config
  - CRA env vars (`REACT_APP_*`) → Vite `import.meta.env` pattern
  - `require.context()` → `import.meta.glob()`
  - CRA proxy → Vite `server.proxy`
- Migrate test runner from react-scripts test (Jest) to Vitest
- Update npm scripts: `react-scripts start` → `vite`, `react-scripts build` → `vite build`
- Add Vite-specific configurations: `vite.config.ts`, `index.html` at root
- Remove CRA dependencies (`react-scripts`, `@testing-library/*`, CRA-specific configs)
- Keep all existing functionality unchanged

## Capabilities

### New Capabilities
- `build-system`: Vite-based build with fast HMR, optimized production builds, and Vitest test runner

### Modified Capabilities

(none — no existing requirement changes)

## Impact

- `package.json`: replace `react-scripts` with `vite` + `@vitejs/plugin-react`, add `vitest` + `@testing-library/react`, remove CRA-specific configs
- New files: `vite.config.ts`, `index.html` (root level)
- Removed files: CRA config references, `public/manifest.json` if unused
- Env vars: `REACT_APP_*` → `VITE_*`
- `require.context()` calls → `import.meta.glob()` patterns
- Test config: Jest config → Vitest
- Build output: `build/` → `dist/`
