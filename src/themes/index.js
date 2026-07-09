import React, { createContext, useContext, useMemo } from 'react'
import { getTheme, getAllThemes, hasTheme, registerTheme } from './registry'

export { getTheme, getAllThemes, hasTheme, registerTheme }

/**
 * Build a className string for a card element from its parts.
 * Always places theme first for consistent CSS selector matching.
 * Fixes the bug where renderGadget put theme last.
 * @param {Object} options
 * @param {string} options.theme - Theme id
 * @param {string} options.cardType - Card type (model, vehicle, etc.)
 * @param {'front'|'back'} options.side
 * @param {string} [options.role]
 * @param {string} [options.type]
 * @returns {string}
 */
export function buildCardClassName({ theme, cardType, side, role, type }) {
  const parts = [theme, 'card', cardType, side]
  if (role) parts.push(role.toLowerCase())
  if (type) parts.push(type.toLowerCase())
  return parts.join(' ')
}

/**
 * @type {React.Context<string>}
 */
const ThemeContext = createContext('core')

/**
 * Provider that sets the active theme context.
 * @param {{ theme: string, children: React.ReactNode }} props
 */
export function ThemeProvider({ theme, children }) {
  const value = useMemo(() => theme || 'core', [theme])
  return React.createElement(ThemeContext.Provider, { value }, children)
}

/**
 * Hook to get the current theme id from context.
 * @returns {string}
 */
export function useTheme() {
  return useContext(ThemeContext)
}

/**
 * Hook that returns the full theme config for a given theme id.
 * Falls back to core if id is unknown.
 * @param {string} [id]
 * @returns {import('./types').ThemeConfig}
 */
export function useThemeConfig(id) {
  const contextTheme = useTheme()
  const themeId = id || contextTheme
  return useMemo(() => getTheme(themeId), [themeId])
}
