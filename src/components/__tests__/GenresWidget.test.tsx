import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GenresWidget } from '../GenresWidget';

const enumOptions = [
  { value: { name: 'Civilian', category: 'core', chr: 'A' } },
  { value: { name: 'Crime', category: 'core', chr: 'B' } },
  { value: { name: 'Epic', category: 'fantasy', chr: 'A' } },
];

function renderWidget(overrides: Record<string, unknown> = {}) {
  const onChange = vi.fn();
  const onCustomUpdate = vi.fn();
  const view = render(
    React.createElement(GenresWidget, {
      value: [],
      options: { enumOptions },
      customGenres: [],
      onChange,
      onCustomUpdate,
      ...overrides,
    } as unknown as Parameters<typeof GenresWidget>[0]),
  );
  return { ...view, onChange, onCustomUpdate };
}

describe('fase-7 — unified genres widget', () => {
  it('renders the 7TV glyph groups and a Custom row in the same control', () => {
    const { container } = renderWidget();
    expect(container.querySelector('[data-testid="genres-widget"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="custom-genres"]')).not.toBeNull();
    expect(screen.getByRole('group', { name: 'core' })).not.toBeNull();
    expect(screen.getByRole('group', { name: 'fantasy' })).not.toBeNull();
    expect(container.querySelectorAll('[data-genre-tile]').length).toBe(3);
  });

  it('toggles a 7TV genre on and off', () => {
    const { onChange } = renderWidget();
    const tile = screen.getByRole('checkbox', { name: 'Civilian' });
    fireEvent.click(tile);
    expect(onChange).toHaveBeenLastCalledWith([{ name: 'Civilian', category: 'core', chr: 'A' }]);
  });

  it('marks genres loaded as legacy plain names and toggles them off', () => {
    const { onChange } = renderWidget({ value: ['Civilian'] });
    const tile = screen.getByRole('checkbox', { name: 'Civilian' });
    expect(tile.getAttribute('aria-checked')).toBe('true');
    fireEvent.click(tile);
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it('shows saved custom icons as tiles of the Custom row', () => {
    const src = 'data:image/png;base64,AAA';
    const { container } = renderWidget({ customGenres: [src] });
    const custom = container.querySelector('[data-testid="custom-genres"]') as HTMLElement;
    expect(custom.querySelectorAll('[data-genre-tile]').length).toBe(1);
    expect(custom.querySelector('img')?.getAttribute('src')).toBe(src);
  });

  it('normalizes legacy { src } custom icons and marks them active', () => {
    const src = 'data:image/png;base64,AAA';
    const { container } = renderWidget({ customGenres: [{ src }] });
    const custom = container.querySelector('[data-testid="custom-genres"]') as HTMLElement;
    const tile = custom.querySelector('[data-genre-tile]') as HTMLElement;
    expect(tile.getAttribute('aria-checked')).toBe('true');
    expect(custom.querySelector('img')?.getAttribute('src')).toBe(src);
  });

  it('uploads a custom icon into the library and applies it to the card in one write', async () => {
    const { container, onCustomUpdate } = renderWidget();
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['png'], 'genre.png', { type: 'image/png' });
    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() => expect(onCustomUpdate).toHaveBeenCalled());
    const patch = onCustomUpdate.mock.calls[0][0];
    expect(String(patch.genres[0])).toContain('data:image/png');
    expect(patch.activeGenres).toEqual(patch.genres);
  });

  it('toggles a custom icon on the card without touching the library', () => {
    const src = 'data:image/png;base64,AAA';
    const { container, onCustomUpdate } = renderWidget({ customGenres: [src], activeGenres: [src] });
    const custom = container.querySelector('[data-testid="custom-genres"]') as HTMLElement;
    fireEvent.click(custom.querySelector('[data-genre-tile]') as HTMLElement);
    expect(onCustomUpdate).toHaveBeenLastCalledWith({ activeGenres: [] });
  });

  it('opens the image editor on the right only in edit mode and deletes from it', async () => {
    const src = 'data:image/png;base64,AAA';
    const { container, onCustomUpdate } = renderWidget({ customGenres: [src], activeGenres: [src] });
    const custom = container.querySelector('[data-testid="custom-genres"]') as HTMLElement;
    const tile = custom.querySelector('[data-genre-tile]') as HTMLElement;

    fireEvent.click(tile);
    expect(container.querySelector('[data-testid="custom-genre-editor"]')).toBeNull();
    onCustomUpdate.mockClear();

    fireEvent.click(screen.getByRole('button', { name: /Edit custom genres/ }));
    expect(container.querySelector('[data-testid="custom-genre-editor-empty"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="custom-genre-manager"]')).toBeNull();

    fireEvent.click(tile);
    expect(container.querySelector('[data-testid="custom-genre-manager"]')).not.toBeNull();
    expect(onCustomUpdate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(onCustomUpdate).toHaveBeenCalledWith({ genres: [], activeGenres: [] }));
    expect(container.querySelector('[data-testid="custom-genre-manager"]')).toBeNull();
  });
});
