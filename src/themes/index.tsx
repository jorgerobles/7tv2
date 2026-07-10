import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { getTheme, getAllThemes, hasTheme, registerTheme } from './registry'
import type { ThemeConfig } from '../types/theme'

export { getTheme, getAllThemes, hasTheme, registerTheme }

export interface CardClassNameOptions {
  theme: string;
  cardType: string;
  side: 'front' | 'back';
  role?: string;
  type?: string;
}

export function buildCardClassName({ theme, cardType, side, role, type }: CardClassNameOptions): string {
  const parts = [theme, 'card', cardType, side]
  if (role) parts.push(role.toLowerCase())
  if (type) parts.push(type.toLowerCase())
  return parts.join(' ')
}

const ThemeContext = createContext('core')

export function ThemeProvider({ theme, children }: { theme: string; children: ReactNode }) {
  const value = useMemo(() => theme || 'core', [theme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): string {
  return useContext(ThemeContext)
}

export function useThemeConfig(id?: string): ThemeConfig {
  const contextTheme = useTheme()
  const themeId = id || contextTheme
  return useMemo(() => getTheme(themeId), [themeId])
}
