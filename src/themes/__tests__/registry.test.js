import { getTheme, getAllThemes, hasTheme, registerTheme } from '../registry'
import core from '../core/index'
import fantasy from '../fantasy/index'
import apocalypse from '../apocalypse/index'
import eighties from '../eighties/index'
import pulp from '../pulp/index'

describe('ThemeRegistry', () => {
  it('returns core theme config by id', () => {
    const theme = getTheme('core')
    expect(theme).toBeDefined()
    expect(theme.id).toBe('core')
    expect(theme.textColor).toBe('#000000')
    expect(theme.accentColor).toBe('#862419')
  })

  it('returns fantasy theme config', () => {
    const theme = getTheme('fantasy')
    expect(theme.id).toBe('fantasy')
    expect(theme.textColor).toBe('#58595b')
    expect(theme.accentColor).toBe('#318bbf')
    expect(theme.cardTypeOverrides.model.pic.borderRadius).toBe('0')
  })

  it('returns apocalypse theme config', () => {
    const theme = getTheme('apocalypse')
    expect(theme.id).toBe('apocalypse')
    expect(theme.overlayImage).toContain('apoc')
    expect(theme.title.rotate).toBe(true)
  })

  it('returns pulp theme config', () => {
    const theme = getTheme('pulp')
    expect(theme.id).toBe('pulp')
    expect(theme.overlayImage).toContain('pulp')
    expect(theme.title.rotate).toBe(true)
  })

  it('returns eighties theme config with role backgrounds', () => {
    const theme = getTheme('eighties')
    expect(theme.id).toBe('eighties')
    expect(theme.hideSfxRibbon).toBe(true)
    expect(theme.backgrounds.roles.star.front).toContain('80s-heroic-star-front')
    expect(theme.backgrounds.roles.extra.front).toContain('80s-extras-front')
    expect(theme.title.hidden).toBe(true)
  })

  it('falls back to core for unknown theme id', () => {
    const theme = getTheme('nonexistent')
    expect(theme.id).toBe('core')
  })

  it('returns all themes via getAllThemes', () => {
    const all = getAllThemes()
    expect(all).toHaveLength(5)
    expect(all.map(t => t.id).sort()).toEqual([
      'apocalypse', 'core', 'eighties', 'fantasy', 'pulp',
    ])
  })

  it('checks theme existence with hasTheme', () => {
    expect(hasTheme('core')).toBe(true)
    expect(hasTheme('fantasy')).toBe(true)
    expect(hasTheme('apocalypse')).toBe(true)
    expect(hasTheme('eighties')).toBe(true)
    expect(hasTheme('pulp')).toBe(true)
    expect(hasTheme('unknown')).toBe(false)
  })

  it('registers a new theme at runtime', () => {
    const custom = {
      id: 'custom',
      name: 'Custom',
      textColor: '#ff0000',
      accentColor: '#00ff00',
      emColor: '#0000ff',
      backgrounds: { front: 'img.jpg', back: 'img.jpg' },
    }
    registerTheme(custom)
    expect(hasTheme('custom')).toBe(true)
    expect(getTheme('custom').name).toBe('Custom')
  })
})

describe('Theme package structure (self-contained)', () => {
  const THEME_IDS = ['core', 'fantasy', 'apocalypse', 'pulp', 'eighties']

  THEME_IDS.forEach(id => {
    describe(id, () => {
      it('has an index.ts file', () => {
        const fs = require('fs')
        const indexPath = `${__dirname}/../${id}/index.ts`
        expect(fs.existsSync(indexPath)).toBe(true)
      })

      it('has a theme.scss file', () => {
        const fs = require('fs')
        const scssPath = `${__dirname}/../${id}/theme.scss`
        expect(fs.existsSync(scssPath)).toBe(true)
      })

      it('has images directory with at least one file', () => {
        const fs = require('fs')
        const imgDir = `${__dirname}/../${id}/images`
        expect(fs.existsSync(imgDir)).toBe(true)
        const files = fs.readdirSync(imgDir)
        expect(files.length).toBeGreaterThan(0)
      })
    })
  })
})

describe('Theme configs (data integrity)', () => {
  const REQUIRED_KEYS = ['id', 'name', 'textColor', 'accentColor', 'emColor', 'backgrounds', 'title']
  const THEMES = [core, fantasy, apocalypse, eighties, pulp]

  THEMES.forEach(theme => {
    describe(theme.name, () => {
      REQUIRED_KEYS.forEach(key => {
        it(`has required key "${key}"`, () => {
          expect(theme).toHaveProperty(key)
        })
      })

      it('has front and back backgrounds', () => {
        expect(theme.backgrounds.front).toBeTruthy()
        expect(theme.backgrounds.back).toBeTruthy()
      })

      it('has a non-empty id', () => {
        expect(theme.id.length).toBeGreaterThan(0)
      })

      it('has a valid title config', () => {
        expect(theme.title).toHaveProperty('align')
        expect(typeof theme.title.hidden).toBe('boolean')
      })

      if (theme.overlayImage) {
        it('overlayImage is a string', () => {
          expect(typeof theme.overlayImage).toBe('string')
        })
      }

      if (theme.weaponIcons) {
        it('weaponIcons has font defined', () => {
          expect(typeof theme.weaponIcons.font).toBe('string')
        })
      }

      if (theme.cardTypeOverrides) {
        Object.entries(theme.cardTypeOverrides).forEach(([cardType, overrides]) => {
          it(`cardTypeOverrides.${cardType} has valid structure`, () => {
            expect(typeof cardType).toBe('string')
            expect(overrides).toBeTruthy()
          })
        })
      }
    })
  })
})
