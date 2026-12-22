import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { Form } from '@rjsf/shadcn';
import validator from '@rjsf/validator-ajv8';
import {
  GridObjectFieldTemplate,
  defaultSpanForField,
  gridCellClassName,
  resolveFieldSpan,
  SHORT_FIELD_SPAN,
  TALL_FIELD_SPAN,
} from '../GridObjectFieldTemplate';

const registry = {
  rootSchema: {},
  templates: {
    TitleFieldTemplate: ({ title }: { title?: string }) => React.createElement('h2', null, title),
    DescriptionFieldTemplate: ({ description }: { description?: string }) => React.createElement('p', null, description),
    ButtonTemplates: { AddButton: (props: { id?: string }) => React.createElement('button', { id: props.id }, 'Add') },
  },
  fields: {},
  widgets: {},
  formContext: {},
  translateString: (text: string) => text,
};

const PROPERTY_SCHEMAS: Record<string, Record<string, unknown>> = {
  name: { type: 'string' },
  profile: { type: 'string' },
  role: { type: 'string', enum: ['leader', 'specialist'] },
  type: { type: 'string', enum: ['model', 'soldier'] },
  photo: { type: 'string', format: 'data-url' },
  stats: { type: 'object', properties: { fight: { type: 'integer' } } },
  notes: { type: 'string' },
  weapons: { type: 'array', items: { type: 'object' } },
  genres: { type: 'array', items: { type: 'string' } },
  health: { type: 'integer' },
  ratings: { type: 'string' },
};

function renderRoot(
  names: string[],
  uiSchema: Record<string, unknown> = {},
  extraProps: Record<string, unknown> = {},
) {
  const properties = names.map((name) => ({
    name,
    content: React.createElement('input', { key: name, id: `root_${name}` }),
  }));
  const schema = {
    type: 'object',
    properties: Object.fromEntries(names.map((name) => [name, PROPERTY_SCHEMAS[name] ?? { type: 'string' }])),
  };
  return render(
    React.createElement(GridObjectFieldTemplate, {
      properties,
      schema,
      uiSchema,
      fieldPathId: { $id: 'root', path: [] },
      formData: {},
      errorSchema: {},
      registry,
      ...extraProps,
    } as never),
  );
}

describe('fase-7 2.1 — GridObjectFieldTemplate compact 12-column grid', () => {
  it('renders a 12-column grid and places paired short fields in half-width columns', () => {
    const { container } = renderRoot(['name', 'profile'], {
      'ui:options': { expandable: false },
    });

    const grid = container.querySelector('[data-section-grid="basic"]');
    expect(grid).not.toBeNull();
    expect(grid?.className).toContain('grid');
    expect(grid?.className).toContain('grid-cols-12');

    const nameCell = container.querySelector<HTMLElement>('[data-field="name"]');
    const profileCell = container.querySelector<HTMLElement>('[data-field="profile"]');
    expect(nameCell).not.toBeNull();
    expect(profileCell).not.toBeNull();
    // Same section grid → same row on md+; base col-span-12 keeps mobile single-column.
    expect(nameCell?.closest('[data-section-grid="basic"]')).toBe(grid);
    expect(profileCell?.closest('[data-section-grid="basic"]')).toBe(grid);
    for (const cell of [nameCell!, profileCell!]) {
      expect(cell.className).toContain('col-span-12');
      expect(cell.className).toContain('md:col-span-6');
      expect(cell.className.split(/\s+/)).not.toContain('md:col-span-12');
    }
  });

  it('gives tall fields full width (picture, stats, textarea, arrays)', () => {
    const { container, getByText } = renderRoot(['name', 'photo', 'stats', 'health', 'ratings', 'genres', 'notes'], {
      'ui:options': { expandable: false },
      notes: { 'ui:widget': 'toolTextareaWidget' },
    });

    // Picture widget sits in the default-open Basic info section.
    expect(container.querySelector('[data-field="photo"]')?.className).toContain('md:col-span-12');

    // Stats + paired short scalars live in the collapsed Attributes section.
    fireEvent.click(getByText('Attributes'));
    expect(container.querySelector('[data-field="stats"]')?.className).toContain('md:col-span-12');
    expect(container.querySelector('[data-field="health"]')?.className).toContain('md:col-span-6');
    expect(container.querySelector('[data-field="ratings"]')?.className).toContain('md:col-span-6');

    // Arrays live in the collapsed Details section; multiline text has its own Notes section.
    fireEvent.click(getByText('Details & custom'));
    expect(container.querySelector('[data-field="genres"]')?.className).toContain('md:col-span-12');
    fireEvent.click(getByText('Notes'));
    expect(container.querySelector('[data-field="notes"]')?.className).toContain('md:col-span-12');
  });

  it('honors declared ui:options.grid spans and falls back to the compact default', () => {
    const { container } = renderRoot(['name', 'profile', 'role', 'type', 'photo'], {
      'ui:options': { expandable: false, grid: { name: 4, profile: 8, role: 7 } },
    });

    expect(container.querySelector('[data-field="name"]')?.className).toContain('md:col-span-4');
    expect(container.querySelector('[data-field="profile"]')?.className).toContain('md:col-span-8');
    expect(container.querySelector('[data-field="role"]')?.className).toContain('md:col-span-7');
    // Undeclared short scalar → compact half-width default.
    expect(container.querySelector('[data-field="type"]')?.className).toContain('md:col-span-6');
    // Undeclared tall field → full width default.
    expect(container.querySelector('[data-field="photo"]')?.className).toContain('md:col-span-12');
  });

  it('lets declared grid spans override tall defaults too', () => {
    const { container } = renderRoot(['photo'], {
      'ui:options': { expandable: false, grid: { photo: 6 } },
    });
    expect(container.querySelector('[data-field="photo"]')?.className).toContain('md:col-span-6');
  });

  it('delegates non-root (nested / array-item) objects to the theme default template', () => {
    const properties = [
      { name: 'name', content: React.createElement('input', { id: 'root_special_effects_0_name' }) },
    ];
    const { container } = render(
      React.createElement(GridObjectFieldTemplate, {
        properties,
        schema: { type: 'object', properties: { name: { type: 'string' } } },
        uiSchema: {},
        fieldPathId: { $id: 'root_special_effects_0', path: ['special_effects', 0] },
        formData: { name: 'x' },
        errorSchema: {},
        registry,
      } as never),
    );

    // No section grid/cells: the shadcn default ObjectFieldTemplate output is used instead.
    expect(container.querySelector('[data-section-grid]')).toBeNull();
    expect(container.querySelector('[data-field]')).toBeNull();
    expect(container.querySelector('#root_special_effects_0_name')).not.toBeNull();
  });
});

describe('fase-7 2.1 — span helpers', () => {
  it('classifies short scalars as half width and tall fields as full width', () => {
    expect(defaultSpanForField({ type: 'string' }, undefined)).toBe(SHORT_FIELD_SPAN);
    expect(defaultSpanForField({ type: 'integer' }, undefined)).toBe(SHORT_FIELD_SPAN);
    expect(defaultSpanForField({ type: 'boolean' }, undefined)).toBe(SHORT_FIELD_SPAN);
    expect(defaultSpanForField({ type: 'string', enum: ['a', 'b'] }, undefined)).toBe(SHORT_FIELD_SPAN);
    expect(defaultSpanForField({ type: 'string' }, { 'ui:widget': 'textarea' })).toBe(TALL_FIELD_SPAN);
    expect(defaultSpanForField({ type: 'string' }, { 'ui:widget': 'toolTextareaWidget' })).toBe(TALL_FIELD_SPAN);
    expect(defaultSpanForField({ type: 'string', format: 'data-url' }, undefined)).toBe(TALL_FIELD_SPAN);
    expect(defaultSpanForField({ type: 'string' }, { 'ui:widget': 'pictureWidget' })).toBe(TALL_FIELD_SPAN);
    expect(defaultSpanForField({ type: 'string' }, { 'ui:widget': 'iconCheckboxes' })).toBe(TALL_FIELD_SPAN);
    expect(defaultSpanForField({ type: 'string' }, { 'ui:widget': 'checkboxes' })).toBe(TALL_FIELD_SPAN);
    expect(defaultSpanForField({ type: 'array', items: {} }, undefined)).toBe(TALL_FIELD_SPAN);
    expect(defaultSpanForField({ type: 'object', properties: { a: { type: 'string' } } }, undefined)).toBe(
      TALL_FIELD_SPAN,
    );
  });

  it('clamps declared spans into 1..12 and prefers declared values', () => {
    expect(resolveFieldSpan('name', { name: 4 }, { type: 'string' }, undefined)).toBe(4);
    expect(resolveFieldSpan('photo', undefined, { type: 'string', format: 'data-url' }, undefined)).toBe(12);
    expect(resolveFieldSpan('name', { name: 99 }, { type: 'string' }, undefined)).toBe(12);
    expect(resolveFieldSpan('name', { name: 0 }, { type: 'string' }, undefined)).toBe(1);
    expect(resolveFieldSpan('name', { name: Number.NaN }, { type: 'string' }, undefined)).toBe(SHORT_FIELD_SPAN);
  });

  it('produces mobile-first col-span classes', () => {
    expect(gridCellClassName(6)).toBe('col-span-12 md:col-span-6');
    expect(gridCellClassName(12)).toBe('col-span-12 md:col-span-12');
  });
});

// Ensure the template imports the shadcn default (not the removed react-bootstrap theme).
describe('fase-7 2.1/2.4 — integration with the real @rjsf/shadcn Form', () => {
  it('renders sections for the root object and navigates validation errors to their field', () => {
    const schema = {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string' },
        profile: { type: 'string' },
        health: { type: 'integer', minimum: 1 },
      },
    };
    const uiSchema = {
      'ui:options': { expandable: false, grid: { name: 6, profile: 6, health: 6 } },
      'ui:order': ['name', 'profile', 'health'],
    };
    const { container, getByRole } = render(
      React.createElement(Form as never, {
        schema,
        uiSchema,
        validator,
        templates: { ObjectFieldTemplate: GridObjectFieldTemplate },
        formData: { name: 'Test', profile: 'p', health: 0 },
        liveValidate: true,
      }),
    );

    // Root object got the section layout with paired half-width short fields.
    expect(container.querySelector('[data-section-grid="basic"]')).not.toBeNull();
    expect(container.querySelector('[data-field="name"]')?.className).toContain('md:col-span-6');
    expect(container.querySelector('[data-field="profile"]')?.className).toContain('md:col-span-6');

    // Editing a field triggers RJSF live validation (health=0 violates minimum 1).
    const nameInput = container.querySelector<HTMLInputElement>('#root_name');
    expect(nameInput).not.toBeNull();
    fireEvent.change(nameInput!, { target: { value: 'Edited' } });

    // Validation error on health (Attributes section, collapsed) surfaces in the error list.
    const attributes = getByRole('button', { name: 'Attributes' });
    expect(attributes.getAttribute('aria-expanded')).toBe('false');
    const errorButton = container.querySelector<HTMLButtonElement>('[data-error-field="health"]');
    expect(errorButton).not.toBeNull();
    expect(errorButton?.textContent).toMatch(/Health: must be >= 1/);

    fireEvent.click(errorButton!);
    expect(attributes.getAttribute('aria-expanded')).toBe('true');
    const healthInput = container.querySelector<HTMLInputElement>('#root_health');
    expect(healthInput).not.toBeNull();
    expect(document.activeElement).toBe(healthInput);
  });
});

describe('fase-7 2.1 — theme delegation source', () => {
  it('does not import react-bootstrap', () => {
    const sources = import.meta.glob('../GridObjectFieldTemplate.tsx', {
      query: '?raw',
      import: 'default',
      eager: true,
    }) as Record<string, string>;
    const source = Object.values(sources)[0] ?? '';
    expect(source.length).toBeGreaterThan(0);
    expect(source).not.toContain('react-bootstrap');
    expect(source).toContain('@rjsf/shadcn');
  });
});
