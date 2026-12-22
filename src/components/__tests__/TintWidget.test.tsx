import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { TintWidget } from '../TintWidget';

// Radix Slider needs a few browser APIs jsdom lacks.
if (typeof globalThis.ResizeObserver === 'undefined') {
  class Stub { observe() {} unobserve() {} disconnect() {} }
  (globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = Stub;
}

const schema = { minimum: 0, maximum: 360, title: 'Card tint' };

describe('fase-7 — Card tint widget', () => {
  it('shows the current value next to the slider', () => {
    const { getByTestId } = render(
      React.createElement(TintWidget, { id: 'root___custom_tint', value: 216, schema, onChange: vi.fn() }),
    );
    expect(getByTestId('tint-value').textContent).toBe('216°');
  });

  it('writes at the field path so the root form data is not replaced', () => {
    const onChange = vi.fn();
    const { container } = render(
      React.createElement(TintWidget, {
        id: 'root___custom_tint',
        value: 0,
        schema,
        onChange,
        fieldPathId: { path: ['__custom', 'tint'] },
      }),
    );
    const slider = container.querySelector('[role="slider"]') as HTMLElement;
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalled();
    expect(onChange.mock.calls[0][1]).toEqual(['__custom', 'tint']);
  });

  it('falls back to the id-derived path when fieldPathId is not provided', () => {
    const onChange = vi.fn();
    const { container } = render(
      React.createElement(TintWidget, { id: 'root___custom_tint', value: 0, schema, onChange }),
    );
    const slider = container.querySelector('[role="slider"]') as HTMLElement;
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onChange.mock.calls[0][1]).toEqual(['custom', 'tint']);
  });
});
