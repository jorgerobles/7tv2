import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';

// Isolate the test to CharacterEditor's own render: mock the heavy form machinery
// and the custom widgets/fields so only the Form shell + its Validate button render.
vi.mock('@rjsf/react-bootstrap', () => ({
  Form: ({ children }: { children?: React.ReactNode }) =>
    React.createElement('div', { 'data-testid': 'rjsf-form' }, children),
  Templates: { ObjectFieldTemplate: () => null },
}));
vi.mock('../FormWidgets', () => ({
  CollapseObjectField: () => null,
  IconCheckboxes: () => null,
  ObjectSelectField: () => null,
  PictureWidget: () => null,
  ToolArrayField: () => () => null,
  ToolTextareaWidget: () => null,
}));
vi.mock('../CharacterWidgets', () => ({
  ModSelect: () => null,
  ProfileSelector: () => null,
  SFXSelect: () => null,
  SQSelect: () => null,
}));
vi.mock('../../store/hooks', () => ({
  useAppSelector: () => [{ id: 'x', __card: 'model', name: 'Test' }],
}));

import { CharacterEditor } from '../CharacterEditor';

describe('fase-6 9.3 — Validate submit button', () => {
  it('carries the bi-check2 icon and the primary variant', () => {
    const { getByText } = render(
      React.createElement(CharacterEditor, { characterId: 'x' })
    );
    const button = getByText('Validate').closest('button') as HTMLButtonElement;
    expect(button).not.toBeNull();
    expect(button.classList.contains('btn-primary')).toBe(true);
    const icon = button.querySelector('i');
    expect(icon).not.toBeNull();
    expect(icon?.classList.contains('bi')).toBe(true);
    expect(icon?.classList.contains('bi-check2')).toBe(true);
  });
});
