import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import {
  EditorSections,
  collectFieldErrors,
  groupFieldsBySections,
  humanizeFieldName,
  sectionForField,
  FALLBACK_SECTION,
  type EditorSectionField,
} from '../EditorSections';

function field(name: string, overrides: Partial<EditorSectionField> = {}): EditorSectionField {
  return {
    name,
    content: React.createElement('input', { id: `root_${name}` }),
    className: 'col-span-12 md:col-span-6',
    ...overrides,
  };
}

describe('fase-7 2.4 — EditorSections grouping', () => {
  it('groups fields into sections in canonical order, preserving ui:order inside each', () => {
    const grouped = groupFieldsBySections([
      { name: 'name' },
      { name: 'profile' },
      { name: 'role' },
      { name: 'type' },
      { name: 'photo' },
      { name: 'stats' },
      { name: 'health' },
      { name: 'ratings' },
      { name: 'weapons' },
      { name: 'special_effects' },
      { name: 'genres' },
      { name: 'notes' },
      { name: '__custom' },
      { name: '__theme' },
    ]);

    expect(grouped.map((group) => group.section.id)).toEqual(['basic', 'attributes', 'weapons', 'traits', 'details', 'notes']);
    expect(grouped.map((group) => group.section.title)).toEqual([
      'Basic info',
      'Attributes',
      'Weapons',
      'Traits',
      'Details & custom',
      'Notes',
    ]);
    expect(grouped[0].fields.map((f) => f.name)).toEqual(['name', 'profile', 'role', 'type', 'photo']);
    expect(grouped[1].fields.map((f) => f.name)).toEqual(['stats', 'health', 'ratings']);
    expect(grouped[2].fields.map((f) => f.name)).toEqual(['weapons']);
    expect(grouped[3].fields.map((f) => f.name)).toEqual(['special_effects']);
    expect(grouped[4].fields.map((f) => f.name)).toEqual(['genres', '__custom', '__theme']);
    expect(grouped[5].fields.map((f) => f.name)).toEqual(['notes']);
  });

  it('puts unknown field names in the fallback bucket', () => {
    expect(sectionForField('name')).toBe('basic');
    expect(sectionForField('stats')).toBe('attributes');
    expect(sectionForField('special_effects')).toBe('traits');
    expect(sectionForField('weapons')).toBe('weapons');
    expect(sectionForField('notes')).toBe('notes');
    expect(sectionForField('custom_field')).toBe(FALLBACK_SECTION);
    const grouped = groupFieldsBySections([{ name: 'name' }, { name: 'custom_field' }]);
    expect(grouped[1].section.id).toBe(FALLBACK_SECTION);
    expect(grouped[1].fields.map((f) => f.name)).toEqual(['custom_field']);
  });

  it('humanizes field names for display', () => {
    expect(humanizeFieldName('health')).toBe('Health');
    expect(humanizeFieldName('special_effects')).toBe('Special effects');
    expect(humanizeFieldName('__custom')).toBe('Custom');
  });
});

describe('fase-7 2.4 — EditorSections rendering', () => {
  it('opens the default (first) section and keeps the others collapsed', () => {
    const { container, getByRole, getByText } = render(
      React.createElement(EditorSections, {
        fields: [field('name'), field('profile'), field('stats'), field('health'), field('notes')],
        rootId: 'root',
      }),
    );

    const basic = getByRole('button', { name: 'Basic info' });
    const attributes = getByRole('button', { name: 'Attributes' });
    expect(basic.getAttribute('aria-expanded')).toBe('true');
    expect(attributes.getAttribute('aria-expanded')).toBe('false');

    // Section order is fixed.
    const triggers = Array.from(container.querySelectorAll('[data-section-trigger]')).map((el) =>
      el.getAttribute('data-section-trigger'),
    );
    expect(triggers).toEqual(['basic', 'attributes', 'notes']);

    // Default-open section content is mounted; collapsed ones are not.
    expect(container.querySelector('#root_name')).not.toBeNull();
    expect(container.querySelector('#root_profile')).not.toBeNull();
    expect(container.querySelector('#root_stats')).toBeNull();

    fireEvent.click(attributes);
    expect(attributes.getAttribute('aria-expanded')).toBe('true');
    expect(container.querySelector('#root_stats')).not.toBeNull();
    expect(container.querySelector('#root_health')).not.toBeNull();

    // Collapsing again hides the content.
    fireEvent.click(attributes);
    expect(attributes.getAttribute('aria-expanded')).toBe('false');
    expect(container.querySelector('#root_stats')).toBeNull();

    // Notes close the form in their own trailing section.
    fireEvent.click(getByText('Notes'));
    expect(container.querySelector('#root_notes')).not.toBeNull();
  });

  it('renders hidden fields with the hidden class and custom cell classes', () => {
    const { container } = render(
      React.createElement(EditorSections, {
        fields: [field('name', { className: 'col-span-12 md:col-span-4' }), field('profile', { hidden: true })],
        rootId: 'root',
      }),
    );
    expect(container.querySelector('[data-field="name"]')?.className).toContain('md:col-span-4');
    expect(container.querySelector('[data-field="profile"]')?.className).toBe('hidden');
  });
});

describe('fase-7 2.4 — editor error navigation', () => {
  it('collects one navigable error per field from a nested errorSchema', () => {
    expect(collectFieldErrors(undefined, [{ name: 'name' }])).toEqual([]);
    expect(collectFieldErrors({}, [{ name: 'name' }])).toEqual([]);
    expect(
      collectFieldErrors(
        {
          name: { __errors: ['is a required property'] },
          stats: { fight: { __errors: ['must be <= 10'] } },
          notes: { nested: { deeper: { __errors: ['too long'] } } },
        },
        [{ name: 'name' }, { name: 'stats' }, { name: 'notes' }, { name: 'health' }],
      ),
    ).toEqual([
      { field: 'name', message: 'is a required property' },
      { field: 'stats', message: 'must be <= 10' },
      { field: 'notes', message: 'too long' },
    ]);
  });

  it('lists validation errors and activating one opens its section and focuses the field', () => {
    const { container, getByRole, queryByTestId } = render(
      React.createElement(EditorSections, {
        fields: [field('name'), field('stats'), field('health'), field('notes')],
        rootId: 'root',
        errorSchema: {
          name: { __errors: ['is a required property'] },
          health: { __errors: ['must be >= 1'] },
        },
      }),
    );

    // Error list is rendered with field label + message.
    expect(queryByTestId('editor-error-list')).not.toBeNull();
    const nameError = getByRole('button', { name: /Name: is a required property/ });
    const healthError = getByRole('button', { name: /Health: must be >= 1/ });
    expect(nameError).not.toBeNull();
    expect(healthError).not.toBeNull();

    // Attributes section starts collapsed, so the offending health field is not reachable yet.
    const attributes = getByRole('button', { name: 'Attributes' });
    expect(attributes.getAttribute('aria-expanded')).toBe('false');
    expect(container.querySelector('#root_health')).toBeNull();

    // Activating the error opens the containing section and focuses the field.
    fireEvent.click(healthError);
    expect(attributes.getAttribute('aria-expanded')).toBe('true');
    const healthInput = container.querySelector<HTMLInputElement>('#root_health');
    expect(healthInput).not.toBeNull();
    expect(document.activeElement).toBe(healthInput);

    // An error inside the already-open section focuses its field without closing others.
    fireEvent.click(nameError);
    expect(getByRole('button', { name: 'Basic info' }).getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(container.querySelector('#root_name'));
  });

  it('does not render an error list when there are no errors', () => {
    const { queryByTestId } = render(
      React.createElement(EditorSections, {
        fields: [field('name')],
        rootId: 'root',
        errorSchema: {},
      }),
    );
    expect(queryByTestId('editor-error-list')).toBeNull();
  });

  it('surfaces root-level errors as text instead of dropping them', () => {
    const { getByTestId } = render(
      React.createElement(EditorSections, {
        fields: [field('name')],
        rootId: 'root',
        errorSchema: { __errors: ['must NOT have additional properties'] },
      }),
    );
    const list = getByTestId('editor-error-list');
    expect(list.textContent).toContain('must NOT have additional properties');
  });
});
