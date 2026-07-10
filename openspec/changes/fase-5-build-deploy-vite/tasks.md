## 1. Vite Setup

- [ ] 1.1 Add Vite dependencies to package.json: `vite`, `@vitejs/plugin-react`, `sass`
- [ ] 1.2 Create `vite.config.ts` with React plugin, SCSS support, dev server on port 3000
- [ ] 1.3 Create root `index.html` with script reference to `/src/index.tsx`
- [ ] 1.4 Update `tsconfig.json` with Vite-compatible settings

## 2. Environment & Scripts

- [ ] 2.1 Update `package.json` scripts: `dev` → `vite`, `build` → `vite build`, `preview` → `vite preview`
- [ ] 2.2 Rename `REACT_APP_*` env vars to `VITE_*` (if any exist)
- [ ] 2.3 Remove CRA-specific configs: `PUBLIC_URL` references, `setupTests.js` `#root` creation

## 3. Dependency Migration

- [ ] 3.1 Replace `react-scripts` with `vite` + `@vitejs/plugin-react` in package.json
- [ ] 3.2 Add `vitest`, `@testing-library/react`, `@testing-library/jest-dom` for testing
- [ ] 3.3 Remove CRA-specific packages: `react-scripts`, `@testing-library/user-event`
- [ ] 3.4 Add `typescript`, `@types/react`, `@types/react-dom` (if not already present)

## 4. require.context Migration

- [ ] 4.1 Replace `require.context()` calls in `CharacterWidgets.tsx` with `import.meta.glob()`
- [ ] 4.2 Replace `require.context()` calls in `helpers.ts` `readContext` function
- [ ] 4.3 Update global type declarations for `import.meta.glob`

## 5. Vite Config & Build

- [ ] 5.1 Configure Vite to handle `.yaml` files as assets (not raw imports)
- [ ] 5.2 Configure Vite base path for production builds
- [ ] 5.3 Move `public/` assets to Vite's `public/` convention

## 6. Test Migration

- [ ] 6.1 Create `vitest.config.ts` (or add to vite.config.ts) with React testing setup
- [ ] 6.2 Update test setup to use Vitest's global setup
- [ ] 6.3 Remove `react-scripts test` dependency from tests

## 7. Verification

- [ ] 7.1 Run `npm run dev` and verify the app loads without errors
- [ ] 7.2 Run `npm run build` and verify production build succeeds
- [ ] 7.3 Run `npm test` and verify all 139 tests pass
- [ ] 7.4 Verify headless Chrome shows no runtime errors
