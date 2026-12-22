import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';

// Radix Tooltip needs a provider in real use; the template supplies its own.
import { FieldTemplate } from '../FieldTemplate';

const StubWrap = ({ children }: { children?: React.ReactNode }) =>
  React.createElement('div', { 'data-testid': 'wrap' }, children);

const registry = {
  templates: { WrapIfAdditionalTemplate: StubWrap },
  rootSchema: {},
  formContext: {},
};

function renderField(extra: Record<string, unknown> = {}) {
  return render(
    React.createElement(FieldTemplate, {
      id: 'root_name',
      label: 'Name',
      displayLabel: true,
      rawDescription: 'The name of the model',
      description: React.createElement('span', null, 'The name of the model'),
      required: true,
      children: React.createElement('input', { id: 'root_name' }),
      registry,
      ...extra,
    } as unknown as Parameters<typeof FieldTemplate>[0]),
  );
}

describe('fase-7 — field descriptions are an info icon next to the label', () => {
  it('renders the description as a tooltip trigger, not as inline text', () => {
    const { container } = renderField();
    const trigger = container.querySelector('[data-testid="field-description-toggle"]');
    expect(trigger).not.toBeNull();
    expect(trigger?.getAttribute('aria-label')).toBe('Field description');
    expect(trigger?.getAttribute('aria-describedby')).toBe('root_name__info');
    expect(trigger?.querySelector('svg')).not.toBeNull();
    // no stray description paragraph under the field
    expect(screen.queryByText('The name of the model')).toBeNull();
  });

  it('keeps the label, the required marker and the field children', () => {
    renderField();
    expect(screen.getByText(/Name/)).not.toBeNull();
    expect(document.getElementById('root_name')).not.toBeNull();
  });

  it('omits the info icon when the field has no description', () => {
    const { container } = renderField({ rawDescription: undefined, description: undefined });
    expect(container.querySelector('[data-testid="field-description-toggle"]')).toBeNull();
  });
});
