import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { CollapseObjectField } from '../FormWidgets';

const StubObjectField = () => React.createElement('div', { 'data-testid': 'stub-objectfield' });
const registry = { fields: { ObjectField: StubObjectField }, templates: {}, widgets: {}, formContext: {} };

function renderTrait(formData: Record<string, unknown>) {
  return render(
    React.createElement(CollapseObjectField as React.ComponentType<Record<string, unknown>>, {
      uiSchema: { 'ui:options': { template: '{name} ({cost})' } },
      formData,
      registry,
    } as Record<string, unknown>),
  );
}

describe('fase-7 3.4 — trait header is the trait summary, never a second bar', () => {
  it('renders `{name} ({cost})` as the accordion header', () => {
    renderTrait({ name: 'Alien Duplicate', cost: 2 });
    expect(screen.getByTestId('trait-summary').textContent).toBe('Alien Duplicate (2)');
  });

  it('renders just the cost for an unnamed trait (no stray index badge)', () => {
    renderTrait({ name: '', cost: 1 });
    expect(screen.getByTestId('trait-summary').textContent).toBe('Unnamed (1)');
    expect(document.querySelector('[data-trait-cost]')).toBeNull();
    expect(document.querySelector('[data-trait-name]')).toBeNull();
  });

  it('says Unnamed when there is no name or cost', () => {
    renderTrait({ name: '', cost: '' });
    expect(screen.getByTestId('trait-summary').textContent).toBe('Unnamed');
  });
});
