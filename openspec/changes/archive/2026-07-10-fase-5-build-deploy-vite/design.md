## Context

Current build system uses CRA (react-scripts 5) which is deprecated. The project has TypeScript files after fase 4 migration, but CRA's webpack config is opaque and slow. `npm install` requires `--legacy-peer-deps` due to react-scripts 5 peer dep conflicts with React 18.

The app is a single-page static app with no SSR/SSG requirements. Asset pipeline includes SCSS, images (jpg/png), YAML files (loaded via fetch at runtime), and font files. Test runner is Jest via react-scripts.

## Goals / Non-Goals

**Goals:**
- Replace react-scripts with Vite for dev server and production builds
- Sub-second HMR during development
- Fast production builds (<10s vs current ~30s)
- Migrate tests from Jest (react-scripts) to Vitest
- Remove `--legacy-peer-deps` requirement
- Keep all existing code working without changes to React components, Redux store, or theme system

**Non-Goals:**
- Changing the runtime behavior of the app
- Code splitting or lazy loading (beyond Vite's defaults)
- SSR/SSG
- Docker or deployment config changes

## Decisions

- **Vite over Webpack/Turbopack**: Vite is the most mature CRA replacement, has the largest community, and natively supports React + TypeScript + SCSS without plugins. `@vitejs/plugin-react` provides React Refresh (HMR) out of the box.
- **Vitest over Jest**: Vitest is API-compatible with Jest, uses Vite's transform pipeline (no separate config), and is significantly faster. Tests using `@testing-library/react` work unchanged.
- **Keep `require.context()` → `import.meta.glob()`**: The app uses `require.context()` in CharacterWidgets and themes registry for dynamic imports. Vite does not support `require.context()`. Replace with `import.meta.glob()` which is the ESM equivalent.
- **Keep `index.html` at root (Vite convention)**: CRA uses `public/index.html` with `%PUBLIC_URL%` injection. Vite uses root `index.html` with direct script tags. Move and adapt.
- **Env vars**: Change `REACT_APP_*` → `VITE_*` prefix (Vite convention). Currently no env vars are used, so this is purely forward-looking.
- **Build output**: Change from `build/` to `dist/` (Vite default). Update any references.

## Risks / Trade-offs

- **[Risk] `require.context()` has no direct Vite equivalent for all patterns** → Mitigation: The app uses only simple `require.context()` calls (directory, recursive flag, regex filter). `import.meta.glob()` with `eager: true` covers all cases.
- **[Risk] react-scripts polyfills Node.js built-ins (Buffer, process.env) that Vite doesn't** → Mitigation: The app doesn't use Node.js built-ins in browser code. Vite's `define` config can inject `process.env` polyfills if needed.
- **[Trade-off] Dropping CRA means losing CRA's Jest setup** → Vitest replaces Jest with near-zero config and same API. Test files and assertions work unchanged.
