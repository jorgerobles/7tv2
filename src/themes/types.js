/**
 * @typedef {'core'|'fantasy'|'apocalypse'|'pulp'|'eighties'} ThemeId
 */

/**
 * @typedef {Object} StatColors
 * @property {string} [fight]
 * @property {string} [shoot]
 * @property {string} [defence]
 * @property {string} [mind]
 * @property {string} [body]
 * @property {string} [spirit]
 */

/**
 * @typedef {Object} TitleConfig
 * @property {boolean} [rotate]
 * @property {string} [color]
 * @property {string} [fontSize]
 * @property {'center'|'left'|'right'} [align]
 * @property {boolean} [hidden] - Hide title on back (eighties)
 */

/**
 * @typedef {Object} CardTypeOverrides
 * @property {string} [front]
 * @property {string} [back]
 * @property {Object} [stats]
 * @property {import('./types').StatColors} [stats.colors]
 * @property {Object} [pic]
 * @property {string} [pic.width]
 * @property {string} [pic.height]
 * @property {string} [pic.left]
 * @property {string} [pic.top]
 * @property {string} [pic.borderRadius]
 * @property {string} [pic.border]
 */

/**
 * @typedef {Object} ThemeConfig
 * @property {ThemeId} id
 * @property {string} name
 * @property {string} textColor
 * @property {string} accentColor
 * @property {string} emColor
 * @property {Object} backgrounds
 * @property {string} backgrounds.front
 * @property {string} backgrounds.back
 * @property {Object<string, {front:string, back:string}>} [backgrounds.roles]
 * @property {StatColors} [statColors]
 * @property {TitleConfig} [title]
 * @property {string} [overlayImage]
 * @property {Object} [weaponIcons]
 * @property {string} [weaponIcons.font]
 * @property {string} [weaponIcons.generic]
 * @property {string} [weaponIcons.range]
 * @property {string} [weaponIcons.drive]
 * @property {string} [weaponIcons.presence]
 * @property {boolean} [hideSfxRibbon]
 * @property {Object<string, CardTypeOverrides>} [cardTypeOverrides]
 */

export {}
