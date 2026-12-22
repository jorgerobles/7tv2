import { describe, it, expect } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';
import { TitleField } from '../TitleField';

describe('fase-7 — editor title hierarchy', () => {
  it('renders a subsection heading at the editor subsection scale', () => {
    const { container, getByRole } = render(
      React.createElement(TitleField, { id: 'root_stats__title', title: 'Statistics', uiSchema: {} }),
    );
    const heading = getByRole('heading', { name: 'Statistics' });
    expect(heading.className).toContain('text-sm');
    expect(heading.className).toContain('font-semibold');
    expect(heading).not.toBeNull();
    expect(container.querySelector('h4, h5')).toBeNull();
  });

  it('renders group headings lighter than subsections', () => {
    const { getByRole } = render(
      React.createElement(TitleField, { title: 'Group', uiSchema: { 'ui:options': { heading: 'group' } } }),
    );
    const heading = getByRole('heading', { name: 'Group' });
    expect(heading.className).toContain('uppercase');
    expect(heading.getAttribute('data-title-heading')).toBe('group');
  });
});
