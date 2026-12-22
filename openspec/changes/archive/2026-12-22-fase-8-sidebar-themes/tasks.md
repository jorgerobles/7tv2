# Tasks

## 1. Theme foundation

- [x] 1.1 Add `src/lib/sidebarThemes.ts` with the theme list (`default`, `contrast`, `christmas`), type, and `localStorage` read/write helpers falling back to `default` on invalid values; verify with a unit test
- [x] 1.2 Add scoped token blocks `.sidebar[data-sidebar-theme="contrast"]` and `.sidebar[data-sidebar-theme="christmas"]` in `src/assets/index.css`, make `.sidebar` use `var(--background)`/`var(--foreground)`, and replace hardcoded sidebar colors (`#C1DFEA`, `#eee`, `.help` yellow) with tokens/theme-scoped rules; verify build succeeds and default look is unchanged

## 2. Picker and wiring

- [x] 2.1 Add a bottom-bar palette icon button (`SidebarThemeMenu`, next to the debug button) that opens a popover menu with Default / Contrast / Christmas and a check on the active theme; verify with a unit test that picking a theme calls the change handler
- [x] 2.2 Wire `sidebarTheme` state in `App.tsx`, persist changes to `localStorage['sidebarTheme']`, apply `data-sidebar-theme` to both the desktop sidebar panel and the mobile drawer sidebar; verify persistence across reload in Chrome

## 3. Verification

- [x] 3.1 Chrome headless check of all three themes on desktop (1440x900) and mobile drawer (390x844), confirming readable contrast in header, toolbar, casting selector, editor form and help, with no console/runtime errors
- [x] 3.2 Run `npm run type-check`, `npm run test -- --run`, `npx playwright test` and `npm run build` with zero errors
