import core from './core/index'
import fantasy from './fantasy/index'
import apocalypse from './apocalypse/index'
import eighties from './eighties/index'
import pulp from './pulp/index'
import type { ThemeConfig } from '../types/theme'

const themes: Record<string, ThemeConfig> = { core, fantasy, apocalypse, eighties, pulp }

export function getTheme(id: string): ThemeConfig {
  return themes[id] || themes.core
}

export function getAllThemes(): ThemeConfig[] {
  return Object.values(themes)
}

export function hasTheme(id: string): boolean {
  return id in themes
}

export function registerTheme(config: ThemeConfig): void {
  themes[config.id] = config
}

export { themes }
