## Why

The fase-7 shadcn sidebar is always light (white paper), which sits against the dark grey canvas and gives no visual alternative for accessibility or seasonal preference. The user asked for a more contrasted sidebar theme for the shadcn components and a discreet Christmas variant. Relates to AUDIT.md §1 (UI kit) and the fase-7 design system.

## What Changes

- Add selectable sidebar themes for the shadcn sidebar chrome: **Default** (current light), **High contrast** (near-black background, near-white text, stronger borders) and **Christmas** (deep pine green background, warm cream text, muted red/gold accents, no festive imagery).
- Theme is stored on the sidebar container as `data-sidebar-theme` and switches the shadcn CSS tokens (`--background`, `--foreground`, `--primary`, `--border`, etc.) scoped to the sidebar; the header, toolbar, help, casting selector and editor form inherit them.
- Add a compact theme picker in the sidebar header and persist the selection in `localStorage` (`sidebarTheme`).
- No changes to the card canvas, card themes or export output.

## Capabilities

### New Capabilities

- `sidebar-themes`: Selectable contrast and seasonal themes for the shadcn editor sidebar, persisted between sessions.

### Modified Capabilities

None.

## Impact

- **Code:** `src/components/App.tsx` (theme state, `data-sidebar-theme` on the sidebar), `src/components/Ui.tsx` (Toolbar header picker), new `src/lib/sidebarThemes.ts`.
- **Styles:** `src/assets/index.css` (sidebar background uses tokens + theme token blocks), `src/assets/editor.css` (casting selector selection/borders use tokens).
- **Tests:** new unit test for theme persistence/picker; existing suite untouched.
- **Risk:** low — scoped token overrides on `.sidebar[data-sidebar-theme]`; default theme keeps the current light look.
