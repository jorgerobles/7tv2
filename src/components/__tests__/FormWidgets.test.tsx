import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Form } from '@rjsf/shadcn';
import validator from '@rjsf/validator-ajv8';
import { ObjectSelectField, CollapseObjectField } from '../FormWidgets';

// Radix Select relies on browser APIs jsdom does not implement.
if (typeof globalThis.ResizeObserver === 'undefined') {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  (globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = ResizeObserverStub;
}
if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
}
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

const StubDescriptionTemplate = () => null;
const StubObjectField = () => React.createElement('div', { 'data-testid': 'stub-objectfield' });

const stubRegistry = {
  templates: { DescriptionFieldTemplate: StubDescriptionTemplate },
  fields: { ObjectField: StubObjectField },
  widgets: {},
  formContext: {},
};

// All non-test source under src/, loaded as raw text for the grep guard.
const sources = import.meta.glob('../../**/*.{ts,tsx,js,jsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const isSourceFile = (path: string) =>
  !path.includes('.test.') && !path.includes('__tests__');

describe('fase-6 9.2 — no deep @rjsf/core/lib/ imports', () => {
  it('source tree contains no @rjsf/core/lib/ substring', () => {
    const offenders = Object.entries(sources)
      .filter(([path]) => isSourceFile(path))
      .filter(([, src]) => typeof src === 'string' && src.includes('@rjsf/core/lib/'))
      .map(([path]) => path);
    expect(offenders).toEqual([]);
  });
});

describe('fase-7 3.7 — ObjectSelectField uses a shadcn select preserving object values', () => {
  it('renders a combobox (no Bootstrap form-select) showing the selected object option', () => {
    const { container } = render(
      React.createElement(ObjectSelectField as React.ComponentType<Record<string, unknown>>, {
        schema: { enum: [{ Bike: 1 }, { Buggy: 3 }], title: 'Pick' },
        idSchema: { $id: 'root_sel' },
        description: 'a desc',
        onChange: () => { /* noop */ },
        registry: stubRegistry,
        formData: { Bike: 1 },
      } as Record<string, unknown>)
    );
    const trigger = container.querySelector('[role="combobox"]');
    expect(trigger).not.toBeNull();
    expect(trigger?.textContent).toContain('Bike');
    expect(container.querySelector('.form-select')).toBeNull();
    expect(container.querySelector('select.form-control')).toBeNull();
    expect(container.textContent).toContain('Pick');
  });

  it('writes the selected object value (not a stringified key) to onChange', async () => {
    const onChange = vi.fn();
    render(
      React.createElement(ObjectSelectField as React.ComponentType<Record<string, unknown>>, {
        schema: { enum: [{ Bike: 1 }, { Buggy: 3 }], title: 'Type' },
        idSchema: { $id: 'root_type' },
        onChange,
        registry: stubRegistry,
        formData: { Bike: 1 },
      } as Record<string, unknown>)
    );

    const trigger = screen.getByRole('combobox');
    fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false, pointerType: 'mouse', pointerId: 1 });
    const option = await screen.findByRole('option', { name: 'Buggy' });
    fireEvent.keyDown(option, { key: 'Enter' });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({ Buggy: 3 });
    expect(typeof onChange.mock.calls[0][0]).toBe('object');
  });
});

describe('fase-7 3.7 — CollapseObjectField uses a shadcn accordion with the template summary', () => {
  it('shows the summary and exposes the nested object field (no Bootstrap accordion)', () => {
    const { container, getByTestId } = render(
      React.createElement(CollapseObjectField as React.ComponentType<Record<string, unknown>>, {
        uiSchema: { 'ui:options': { template: 'Summary {foo}', fieldLabel: 'Summary' } },
        formData: { foo: 'bar', name: 'bar' },
        registry: stubRegistry,
      } as Record<string, unknown>)
    );
    const trigger = screen.getByRole('button', { name: /Summary bar/ });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(getByTestId('stub-objectfield')).not.toBeNull();
    expect(container.querySelector('.accordion')).toBeNull();
    expect(container.querySelector('details')).toBeNull();
  });

  it('collapses and expands the nested object field on trigger activation', () => {
    const { getByTestId } = render(
      React.createElement(CollapseObjectField as React.ComponentType<Record<string, unknown>>, {
        uiSchema: { 'ui:options': { template: '{name} ({cost})' } },
        formData: { name: 'Fireball', cost: 5 },
        registry: stubRegistry,
      } as Record<string, unknown>)
    );
    const trigger = screen.getByRole('button', { name: 'Fireball (5)' });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(() => getByTestId('stub-objectfield')).toThrow();
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(getByTestId('stub-objectfield')).not.toBeNull();
  });
});

describe('fase-7 3.8 — __theme select and tint slider (shadcn theme widgets)', () => {
  const schema = {
    type: 'object',
    properties: {
      __theme: { type: 'string', title: 'Theme', enum: ['core', 'apocalypse', 'pulp'] },
      __custom: {
        type: 'object',
        title: 'Custom',
        properties: { tint: { type: 'integer', title: 'Card tint', minimum: 0, maximum: 360 } },
      },
    },
  };
  const uiSchema = {
    __theme: { 'ui:widget': 'select' },
    __custom: { tint: { 'ui:widget': 'range' } },
  };

  it('renders the theme as a select showing the current theme and updates it on choice', async () => {
    const onChange = vi.fn();
    const { container } = render(
      React.createElement(Form as never, {
        schema,
        uiSchema,
        validator,
        formData: { __theme: 'pulp', __custom: { tint: 120 } },
        onChange,
      } as never)
    );

    // Not a native <select>: the shadcn theme renders its FancySelect button.
    expect(container.querySelector('select')).toBeNull();
    const trigger = container.querySelector<HTMLButtonElement>('button[aria-haspopup="listbox"]');
    expect(trigger).not.toBeNull();
    expect(trigger?.textContent).toContain('pulp');

    fireEvent.click(trigger!);
    const option = await screen.findByRole('option', { name: 'apocalypse' });
    fireEvent.click(option);

    const lastEvent = onChange.mock.calls[onChange.mock.calls.length - 1][0] as { formData: Record<string, unknown> };
    expect(lastEvent.formData.__theme).toBe('apocalypse');
  });

  it('renders the tint as a slider displaying its current value and updates it on move', () => {
    const onChange = vi.fn();
    const { container } = render(
      React.createElement(Form as never, {
        schema,
        uiSchema,
        validator,
        formData: { __theme: 'pulp', __custom: { tint: 120 } },
        onChange,
      } as never)
    );

    const slider = screen.getByRole('slider');
    expect(slider.getAttribute('aria-valuenow')).toBe('120');
    expect(slider.getAttribute('aria-valuemin')).toBe('0');
    expect(slider.getAttribute('aria-valuemax')).toBe('360');
    // RangeWidget renders the current numeric value beside the slider.
    expect(container.textContent).toContain('120');

    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    const lastEvent = onChange.mock.calls[onChange.mock.calls.length - 1][0] as { formData: { __custom: { tint: number } } };
    expect(lastEvent.formData.__custom.tint).toBe(121);
  });
});
