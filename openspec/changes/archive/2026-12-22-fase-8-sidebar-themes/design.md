# Design

## Context

`fase-7-shadcn-editor` left the sidebar as white paper with shadcn tokens from `:root` in `src/assets/index.css`. The sidebar contains the toolbar, help, casting selector (`ProfileSelector`/`MiniCard`) and RJSF form widgets; most already consume shadcn tokens, with a few hardcoded colors (`#C1DFEA` selected mini card, `#eee` borders, yellow `.help` note).

## Goals / Non-Goals

**Goals:**
- One selector for three sidebar themes: `default`, `contrast`, `christmas`.
- Theme switches shadcn tokens scoped to the sidebar, so every token-based control (buttons, inputs, selects, accordions, badges, editor) follows without per-component changes.
- Persist the selection and keep `default` pixel-identical to the current sidebar.

**Non-Goals:**
- Changing card themes, the card canvas, or export output.
- Festive imagery, animations or snow; Christmas must stay discreet (palette only).
- Theming the floating genres editor portal (it renders in `document.body`, outside the sidebar).

## Decisions

### Decision 1 — Scoped CSS token overrides on `data-sidebar-theme`

**Choice:** Add `data-sidebar-theme="default|contrast|christmas"` to the sidebar element and define `.sidebar[data-sidebar-theme="..."] { --background: ...; --foreground: ...; ... }` token blocks in `index.css`. Set `.sidebar { background: var(--background); color: var(--foreground) }` so the container follows the tokens. Override the three hardcoded sidebar colors (`.help`, selected mini card, mini card border) via tokens or theme-scoped rules.

**Alternatives considered:**
- *Separate stylesheet per theme.* Rejected: duplicates the token set and requires JS imports; scoped tokens reuse the shadcn layer.
- *Tailwind `data-*` utility variants on every component.* Rejected: touches many components.

**Rationale:** Matches the existing `:root` token architecture; themes are inert when the attribute is absent/default.

### Decision 2 — Token choices

**Choice:**
- **contrast:** near-black background (`oklch(0.145 0 0)`), near-white foreground (`oklch(0.985 0 0)`), light primary with dark primary-foreground, mid-gray secondary/muted/accent, visible borders (`oklch(0.55 0 0)`) and ring (`oklch(0.9 0 0)`), bright destructive red.
- **christmas:** deep pine background (`oklch(0.24 0.045 150)`), warm cream foreground (`oklch(0.96 0.02 95)`), muted red primary (`oklch(0.52 0.16 25)`), dark pine secondary/muted, pine-border (`oklch(0.42 0.06 150)`), soft gold ring (`oklch(0.82 0.10 85)`), cream help note with dark green ink.

**Alternatives considered:**
- *Bright saturated green/red Christmas theme.* Rejected by the "discreto" request; keeps contrast without loud colors.

**Rationale:** Dark surfaces with light text raise contrast against the default white while keeping all shadcn components legible.

### Decision 3 — Bottom-bar palette popover + localStorage

**Choice:** A palette icon button (`SidebarThemeMenu`) in the sidebar's bottom bar next to the debug button opens a popover (`DropdownMenu`, `side="top"`) listing Default / Contrast / Christmas with a check on the active theme, driven by `sidebarTheme` state in `App` and persisted to `localStorage['sidebarTheme']` via helpers in `src/lib/sidebarThemes.ts`. Invalid stored values fall back to `default`.

**Alternatives considered:**
- *shadcn Select dropdown.* Rejected: three options fit in a popover menu and match the debug button idiom.
- *Per-theme settings dialog.* Rejected: overkill.

**Rationale:** One click to switch, visible state, easy to test with RTL.

## Risks / Trade-offs

- **Hardcoded colors inside sidebar widgets** → map the known ones (`.help`, mini card border/selection) to tokens or theme-scoped rules; verify in Chrome for all three themes.
- **Contrast theme contrast ratios** → verify text/background contrast visually and with computed colors in Chrome.
- **Persistence across mobile drawer/desktop panel** → both render the same `.sidebar` element with the attribute; verify both in Chrome.

## Migration Plan

1. Add `src/lib/sidebarThemes.ts` (theme list, type, storage read/write).
2. Add theme token blocks and sidebar background/color token use in `src/assets/index.css`; adjust `editor.css` hardcoded colors.
3. Wire state in `App.tsx` (`data-sidebar-theme` on desktop and mobile sidebar) and the palette menu in the bottom bar.
4. Tests: unit test for storage helpers and picker callback; Chrome check all three themes at desktop and mobile; type-check, unit tests, e2e, build.

**Rollback:** revert the commit; stored `sidebarTheme` is ignored by older code.
