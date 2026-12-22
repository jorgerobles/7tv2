import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ArrayFieldItemTemplate } from '../ArrayFieldItemTemplate';

function renderItem(overrides: Record<string, unknown> = {}, buttons: Record<string, unknown> = {}) {
  const handlers = {
    onMoveUpItem: vi.fn(),
    onMoveDownItem: vi.fn(),
    onCopyItem: vi.fn(),
    onRemoveItem: vi.fn(),
  };
  render(
    React.createElement(ArrayFieldItemTemplate, {
      children: React.createElement('input', { id: 'root_star_quality_0_name' }),
      uiSchema: {},
      parentUiSchema: { 'ui:options': { heading: 'Star Quality 1' } },
      buttonsProps: { index: 0, hasMoveUp: true, hasMoveDown: true, hasCopy: true, hasRemove: true, ...handlers, ...buttons },
      ...overrides,
    } as unknown as Parameters<typeof ArrayFieldItemTemplate>[0]),
  );
  return handlers;
}

describe('fase-7 — array item chrome for stackables', () => {
  it('shows the kind heading instead of the raw RJSF label', () => {
    renderItem();
    expect(screen.getByText('Star Quality 1')).not.toBeNull();
  });

  it('exposes move up/down, duplicate and remove as named icon buttons', () => {
    const h = renderItem();
    for (const label of ['Move up', 'Move down', 'Duplicate', 'Remove']) {
      expect(screen.getByRole('button', { name: label })).not.toBeNull();
    }
    fireEvent.click(screen.getByRole('button', { name: 'Move up' }));
    fireEvent.click(screen.getByRole('button', { name: 'Move down' }));
    fireEvent.click(screen.getByRole('button', { name: 'Duplicate' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(h.onMoveUpItem).toHaveBeenCalledTimes(1);
    expect(h.onMoveDownItem).toHaveBeenCalledTimes(1);
    expect(h.onCopyItem).toHaveBeenCalledTimes(1);
    expect(h.onRemoveItem).toHaveBeenCalledTimes(1);
  });

  it('hides the first item "Move up" and the last item "Move down"', () => {
    renderItem({}, { hasMoveUp: false, hasMoveDown: true });
    expect(screen.queryByRole('button', { name: 'Move up' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Move down' })).not.toBeNull();
    document.body.innerHTML = '';
    renderItem({}, { hasMoveUp: true, hasMoveDown: false, index: 2 });
    expect(screen.queryByRole('button', { name: 'Move down' })).toBeNull();
  });

  it('renders the item fields as children', () => {
    renderItem();
    expect(document.getElementById('root_star_quality_0_name')).not.toBeNull();
  });
});
