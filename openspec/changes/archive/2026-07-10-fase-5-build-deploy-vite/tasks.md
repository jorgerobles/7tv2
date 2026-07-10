## 1. Vite Setup

- [x] 1.1 Add Vite dependencies to package.json: `vite`, `@vitejs/plugin-react`, `sass`
- [x] 1.2 Create `vite.config.ts` with React plugin, SCSS support, dev server on port 3000
- [x] 1.3 Create root `index.html` with script reference to `/src/index.tsx`
- [x] 1.4 Update `tsconfig.json` with Vite-compatible settings

## 2. Environment & Scripts

- [x] 2.1 Update `package.json` scripts: `dev` → `vite`, `build` → `vite build`, `preview` → `vite preview`
- [x] 2.2 Rename `REACT_APP_*` env vars to `VITE_*` (if any exist)
- [x] 2.3 Remove CRA-specific configs: `PUBLIC_URL` references, `setupTests.js` `#root` creation

## 3. Dependency Migration

- [x] 3.1 Replace `react-scripts` with `vite` + `@vitejs/plugin-react` in package.json
- [x] 3.2 Add `vitest`, `@testing-library/react`, `@testing-library/jest-dom` for testing
- [x] 3.3 Remove CRA-specific packages: `react-scripts`, `@testing-library/user-event`
- [x] 3.4 Add `typescript`, `@types/react`, `@types/react-dom` (if not already present)

## 4. require.context Migration

- [x] 4.1 Replace `require.context()` calls in `CharacterWidgets.tsx` with `import.meta.glob()`
- [x] 4.2 Replace `require.context()` calls in `helpers.ts` `readContext` function
- [x] 4.3 Update global type declarations for `import.meta.glob`

## 5. Vite Config & Build

- [x] 5.1 Configure Vite to handle `.yaml` files as assets (not raw imports)
- [x] 5.2 Configure Vite base path for production builds
- [x] 5.3 Move `public/` assets to Vite's `public/` convention

## 6. Test Migration

- [x] 6.1 Create `vitest.config.ts` (or add to vite.config.ts) with React testing setup
- [x] 6.2 Update test setup to use Vitest's global setup
- [x] 6.3 Remove `react-scripts test` dependency from tests

## 7. Verification

- [x] 7.1 Run `npm run dev` and verify the app loads without errors
- [x] 7.2 Run `npm run build` and verify production build succeeds
- [x] 7.3 Run `npm test` and verify all 139 tests pass
- [x] 7.4 Verify headless Chrome shows no runtime errors
