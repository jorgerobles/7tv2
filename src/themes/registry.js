import core from './core/index'
import fantasy from './fantasy/index'
import apocalypse from './apocalypse/index'
import eighties from './eighties/index'
import pulp from './pulp/index'

/**
 * All registered themes, keyed by id.
 * @type {Record<string, import('./types').ThemeConfig>}
 */
const themes = { core, fantasy, apocalypse, eighties, pulp }

/**
 * Get a theme config by id. Falls back to 'core' if unknown.
 * @param {string} id
 * @returns {import('./types').ThemeConfig}
 */
export function getTheme(id) {
  return themes[id] || themes.core
}

/** @returns {import('./types').ThemeConfig[]} */
export function getAllThemes() {
  return Object.values(themes)
}

/** @param {string} id @returns {boolean} */
export function hasTheme(id) {
  return id in themes
}

/** @param {import('./types').ThemeConfig} config */
export function registerTheme(config) {
  themes[config.id] = config
}

export { themes }
