import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import { SidebarThemeMenu } from '../Ui';
import {
  SIDEBAR_THEME_STORAGE_KEY,
  isSidebarTheme,
  readSidebarTheme,
  writeSidebarTheme,
} from '@/lib/sidebarThemes';

// Radix DropdownMenu needs browser APIs jsdom lacks.
if (typeof globalThis.ResizeObserver === 'undefined') {
  class Stub { observe() {} unobserve() {} disconnect() {} }
  (globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = Stub;
}
if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
}
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

function storageWith(value: string | null) {
  return { getItem: (key: string) => (key === SIDEBAR_THEME_STORAGE_KEY ? value : null) };
}

describe('fase-8 — sidebar themes', () => {
  it('accepts only known theme ids', () => {
    expect(isSidebarTheme('default')).toBe(true);
    expect(isSidebarTheme('contrast')).toBe(true);
    expect(isSidebarTheme('christmas')).toBe(true);
    expect(isSidebarTheme('neon')).toBe(false);
    expect(isSidebarTheme(null)).toBe(false);
  });

  it('reads a stored theme and falls back to default', () => {
    expect(readSidebarTheme(storageWith('christmas'))).toBe('christmas');
    expect(readSidebarTheme(storageWith('contrast'))).toBe('contrast');
    expect(readSidebarTheme(storageWith('neon'))).toBe('default');
    expect(readSidebarTheme(storageWith(null))).toBe('default');
  });

  it('writes the selected theme', () => {
    const setItem = vi.fn();
    writeSidebarTheme('contrast', { setItem });
    expect(setItem).toHaveBeenCalledWith(SIDEBAR_THEME_STORAGE_KEY, 'contrast');
  });

  it('opens the palette popover and reports the picked theme', async () => {
    const onChange = vi.fn();
    render(React.createElement(SidebarThemeMenu, { value: 'default', onChange }));
    const trigger = screen.getByRole('button', { name: 'Sidebar theme' });
    fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false, pointerType: 'mouse', pointerId: 1 });
    const item = await screen.findByRole('menuitem', { name: /Christmas/ });
    fireEvent.click(item);
    expect(onChange).toHaveBeenCalledWith('christmas');
  });
});
