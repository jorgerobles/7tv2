import React from 'react'
import { render, screen } from '@testing-library/react'
import { buildCardClassName, ThemeProvider, useTheme, useThemeConfig } from '../index'

describe('buildCardClassName', () => {
  it('builds a basic card className with theme first', () => {
    const result = buildCardClassName({
      theme: 'fantasy',
      cardType: 'model',
      side: 'front',
    })
    expect(result).toBe('fantasy card model front')
  })

  it('appends role when provided', () => {
    const result = buildCardClassName({
      theme: 'core',
      cardType: 'model',
      side: 'back',
      role: 'Star',
    })
    expect(result).toBe('core card model back star')
  })

  it('appends type when provided', () => {
    const result = buildCardClassName({
      theme: 'apocalypse',
      cardType: 'vehicle',
      side: 'front',
      role: 'Heroic',
      type: 'Vehicle',
    })
    expect(result).toBe('apocalypse card vehicle front heroic vehicle')
  })

  it('lowercases role and type', () => {
    const result = buildCardClassName({
      theme: 'pulp',
      cardType: 'model',
      side: 'front',
      role: 'VILLAIN',
      type: 'EXTRA',
    })
    expect(result).toBe('pulp card model front villain extra')
  })

  it('always puts theme first (fixes renderGadget bug)', () => {
    const gadgetFront = buildCardClassName({
      theme: 'core',
      cardType: 'gadget_small',
      side: 'front',
    })
    const gadgetBack = buildCardClassName({
      theme: 'core',
      cardType: 'gadget_small',
      side: 'back',
    })
    expect(gadgetFront).toBe('core card gadget_small front')
    expect(gadgetBack).toBe('core card gadget_small back')
    expect(gadgetFront.startsWith('core')).toBe(true)
    expect(gadgetBack.startsWith('core')).toBe(true)
  })
})

describe('ThemeProvider and hooks', () => {
  function Consumer({ id }) {
    const theme = useTheme()
    const config = useThemeConfig(id)
    return React.createElement('div', {
      'data-testid': 'consumer',
      'data-theme': theme,
      'data-config-id': config.id,
      'data-config-name': config.name,
    })
  }

  it('provides theme via context', () => {
    render(
      React.createElement(ThemeProvider, { theme: 'fantasy' },
        React.createElement(Consumer, {}),
      ),
    )
    const el = screen.getByTestId('consumer')
    expect(el.dataset.theme).toBe('fantasy')
    expect(el.dataset.configId).toBe('fantasy')
    expect(el.dataset.configName).toBe('Fantasy')
  })

  it('defaults to core without provider', () => {
    render(React.createElement(Consumer, {}))
    const el = screen.getByTestId('consumer')
    expect(el.dataset.theme).toBe('core')
    expect(el.dataset.configId).toBe('core')
  })

  it('useThemeConfig returns fallback to core for unknown id', () => {
    render(
      React.createElement(ThemeProvider, { theme: 'nope' },
        React.createElement(Consumer, {}),
      ),
    )
    const el = screen.getByTestId('consumer')
    expect(el.dataset.theme).toBe('nope')
    expect(el.dataset.configId).toBe('core')
  })

  it('useThemeConfig accepts explicit id override', () => {
    render(
      React.createElement(ThemeProvider, { theme: 'core' },
        React.createElement(Consumer, { id: 'eighties' }),
      ),
    )
    const el = screen.getByTestId('consumer')
    expect(el.dataset.theme).toBe('core')
    expect(el.dataset.configId).toBe('eighties')
  })
})
