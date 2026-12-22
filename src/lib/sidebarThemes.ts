export const SIDEBAR_THEMES = [
  { id: 'default', label: 'Default' },
  { id: 'contrast', label: 'Contrast' },
  { id: 'christmas', label: 'Christmas' },
] as const;

export type SidebarTheme = (typeof SIDEBAR_THEMES)[number]['id'];

export const SIDEBAR_THEME_STORAGE_KEY = 'sidebarTheme';

export function isSidebarTheme(value: unknown): value is SidebarTheme {
  return typeof value === 'string' && SIDEBAR_THEMES.some(t => t.id === value);
}

type ReadStorage = Pick<Storage, 'getItem'>;
type WriteStorage = Pick<Storage, 'setItem'>;

export function readSidebarTheme(storage: ReadStorage = localStorage): SidebarTheme {
  try {
    const value = storage.getItem(SIDEBAR_THEME_STORAGE_KEY);
    return isSidebarTheme(value) ? value : 'default';
  } catch {
    return 'default';
  }
}

export function writeSidebarTheme(theme: SidebarTheme, storage: WriteStorage = localStorage) {
  try {
    storage.setItem(SIDEBAR_THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable (private mode); the theme still applies for the session.
  }
}
