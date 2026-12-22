import { describe, it, expect, vi } from 'vitest';
import React, { useState } from 'react';
import { fireEvent, render } from '@testing-library/react';
import { IconCheckboxes } from '../FormWidgets';

type GenreValue = { name?: string; category?: string; chr?: string };

const GENRES: GenreValue[] = [
  { name: 'Civilian', category: 'core', chr: 'A' },
  { name: 'Crime', category: 'core', chr: 'B' },
  { name: 'Epic', category: 'fantasy', chr: 'A' },
];

const options = { enumOptions: GENRES.map((value) => ({ value })) };

function Harness({
  initial = [],
  onChange,
}: {
  initial?: GenreValue[];
  onChange: (values: GenreValue[]) => void;
}) {
  const [value, setValue] = useState<GenreValue[]>(initial);
  return React.createElement(IconCheckboxes as React.ComponentType<Record<string, unknown>>, {
    options,
    value,
    onChange: (next: GenreValue[]) => {
      setValue(next);
      onChange(next);
    },
  } as Record<string, unknown>);
}

describe('fase-7 3.6 — IconCheckboxes compact grouped toggle grid', () => {
  it('renders one group per category with the 7TV icon glyphs and no Bootstrap toggles', () => {
    const { container, getByRole } = render(React.createElement(Harness, { onChange: () => {} }));
    expect(container.querySelectorAll('[role="group"]').length).toBe(2);
    expect(container.querySelector('strong')?.textContent).toBe('core');
    const civilian = getByRole('button', { name: 'Civilian' });
    expect(civilian.getAttribute('aria-pressed')).toBe('false');
    expect(civilian.querySelector('i.font-7tv2-core')?.textContent).toBe('A');
    expect(getByRole('button', { name: 'Epic' }).querySelector('i.font-7tv2-fantasy')?.textContent).toBe('A');
    expect(container.querySelector('input[type="checkbox"]')).toBeNull();
    expect(civilian.className).not.toContain('btn');
  });

  it('toggles a genre value object on and off', () => {
    const onChange = vi.fn();
    const { getByRole } = render(React.createElement(Harness, { onChange }));
    const civilian = getByRole('button', { name: 'Civilian' });

    fireEvent.click(civilian);
    expect(onChange).toHaveBeenLastCalledWith([{ name: 'Civilian', category: 'core', chr: 'A' }]);
    expect(civilian.getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(civilian);
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(civilian.getAttribute('aria-pressed')).toBe('false');
  });

  it('keeps already selected value objects when another one is toggled', () => {
    const onChange = vi.fn();
    const { getByRole } = render(
      React.createElement(Harness, { initial: [GENRES[0]], onChange })
    );
    const crime = getByRole('button', { name: 'Crime' });
    expect(crime.getAttribute('aria-pressed')).toBe('false');

    fireEvent.click(crime);
    expect(onChange).toHaveBeenLastCalledWith([
      { name: 'Civilian', category: 'core', chr: 'A' },
      { name: 'Crime', category: 'core', chr: 'B' },
    ]);
    expect(crime.getAttribute('aria-pressed')).toBe('true');
  });
});
