import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';

const capturedFormProps = vi.hoisted(() => ({ current: null as Record<string, unknown> | null }));

// Isolate the test to CharacterEditor's own render: mock the heavy form machinery
// and the custom widgets/fields so only the Form shell renders.
vi.mock('@rjsf/shadcn', () => ({
  Form: (props: Record<string, unknown> & { children?: React.ReactNode }) => {
    capturedFormProps.current = props;
    return React.createElement('div', { 'data-testid': 'rjsf-form' }, props.children);
  },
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
vi.mock('../GridObjectFieldTemplate', () => ({
  GridObjectFieldTemplate: () => null,
}));
vi.mock('../ArrayFieldTemplate', () => ({
  ArrayFieldTemplate: () => null,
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

describe('fase-7 — the editor has no submit/Validate button', () => {
  it('renders the form without a submit control (validation is live, nothing to submit)', () => {
    const { container, queryByRole } = render(
      React.createElement(CharacterEditor, { characterId: 'x' })
    );
    expect(queryByRole('button', { name: /validate/i })).toBeNull();
    expect(container.querySelector('button[type="submit"]')).toBeNull();
  });
});

describe('fase-7 2.4 — section layout and error navigation wiring', () => {
  it('passes the section grid templates and disables the duplicate theme error list', async () => {
    render(React.createElement(CharacterEditor, { characterId: 'x' }));
    const props = capturedFormProps.current;
    expect(props).not.toBeNull();
    const templates = props!.templates as Record<string, unknown>;
    const gridModule = await import('../GridObjectFieldTemplate');
    const arrayModule = await import('../ArrayFieldTemplate');
    expect(templates.ObjectFieldTemplate).toBe(gridModule.GridObjectFieldTemplate);
    expect(templates.ArrayFieldTemplate).toBe(arrayModule.ArrayFieldTemplate);
    expect(props!.showErrorList).toBe(false);
  });
});
