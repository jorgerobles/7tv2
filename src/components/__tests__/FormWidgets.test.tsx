import { describe, it, expect } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';
import { ObjectSelectField, CollapseObjectField } from '../FormWidgets';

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

describe('fase-6 9.1 — normalized custom widgets render react-bootstrap components', () => {
  it('ObjectSelectField renders Form.Select (.form-select, not legacy form-control select)', () => {
    const { container } = render(
      React.createElement(ObjectSelectField as React.ComponentType<Record<string, unknown>>, {
        schema: { enum: [{ a: 1 }, { b: 2 }], title: 'Pick' },
        idSchema: { $id: 'root_sel' },
        description: 'a desc',
        onChange: () => { /* noop */ },
        registry: stubRegistry,
        formData: { a: 1 },
      } as Record<string, unknown>)
    );
    expect(container.querySelector('.form-select')).not.toBeNull();
    expect(container.querySelector('select.form-control')).toBeNull();
  });

  it('CollapseObjectField renders Accordion (.accordion, not raw <details>)', () => {
    const { container } = render(
      React.createElement(CollapseObjectField as React.ComponentType<Record<string, unknown>>, {
        uiSchema: { 'ui:options': { template: 'Summary {foo}' } },
        formData: { foo: 'bar' },
        registry: stubRegistry,
      } as Record<string, unknown>)
    );
    expect(container.querySelector('.accordion')).not.toBeNull();
    expect(container.querySelector('details')).toBeNull();
  });
});
