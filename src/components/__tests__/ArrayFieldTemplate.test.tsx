import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { ArrayFieldTemplate } from '../ArrayFieldTemplate';

const AddButtonStub = (props: { id?: string; className?: string; onClick?: () => void; disabled?: boolean }) =>
  React.createElement(
    'button',
    { type: 'button', id: props.id, className: props.className, onClick: props.onClick, disabled: props.disabled },
    'Add',
  );

function makeRegistry() {
  return {
    templates: {
      ArrayFieldTitleTemplate: ({
        title,
        optionalDataControl,
      }: {
        title?: string;
        optionalDataControl?: React.ReactNode;
      }) =>
        React.createElement(
          'div',
          null,
          title ? React.createElement('h3', null, title) : null,
          optionalDataControl ?? null,
        ),
      ArrayFieldDescriptionTemplate: ({ description }: { description?: string }) =>
        description ? React.createElement('p', null, description) : null,
      ButtonTemplates: { AddButton: AddButtonStub },
    },
    translateString: (text: string) => text,
  };
}

function makeProps(overrides: Record<string, unknown> = {}) {
  return {
    canAdd: true,
    disabled: false,
    readonly: false,
    fieldPathId: { $id: 'root_mods', path: ['mods'] },
    uiSchema: {},
    schema: { type: 'array', items: { type: 'object' } },
    title: 'Mods',
    items: [
      React.createElement('div', { key: 0, 'data-testid': 'array-item' }, 'Item A'),
      React.createElement('div', { key: 1, 'data-testid': 'array-item' }, 'Item B'),
    ],
    onAddClick: vi.fn(),
    registry: makeRegistry(),
    ...overrides,
  };
}

describe('fase-7 2.2 — ArrayFieldTemplate shadcn layout', () => {
  it('renders items and the shadcn Add button with the RJSF add id and class', () => {
    const props = makeProps();
    const { container, getAllByTestId, getByRole } = render(
      React.createElement(ArrayFieldTemplate, props as never),
    );

    const items = getAllByTestId('array-item');
    expect(items.map((el) => el.textContent)).toEqual(['Item A', 'Item B']);

    const addButton = getByRole('button', { name: 'Add' }) as HTMLButtonElement;
    expect(addButton.id).toBe('root_mods__add');
    expect(addButton.className).toContain('rjsf-array-item-add');
    expect(addButton.closest('.rjsf-array-item-add')).not.toBeNull();

    fireEvent.click(addButton);
    expect(props.onAddClick).toHaveBeenCalledTimes(1);

    // No Bootstrap grid leftovers.
    expect(container.querySelector('.row, .col, .container')).toBeNull();
  });

  it('disables the Add button when the form is disabled or readonly', () => {
    const { getByRole } = render(
      React.createElement(ArrayFieldTemplate, makeProps({ disabled: true }) as never),
    );
    expect((getByRole('button', { name: 'Add' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('hides the Add button when canAdd is false but keeps the items', () => {
    const { queryByRole, getAllByTestId } = render(
      React.createElement(ArrayFieldTemplate, makeProps({ canAdd: false }) as never),
    );
    expect(queryByRole('button', { name: 'Add' })).toBeNull();
    expect(getAllByTestId('array-item')).toHaveLength(2);
  });

  it('renders the title, description and optional data control through the theme templates', () => {
    const { getByText } = render(
      React.createElement(
        ArrayFieldTemplate,
        makeProps({
          schema: { type: 'array', description: 'A list of mods', items: {} },
          optionalDataControl: React.createElement('span', { key: 'opt' }, 'optional control'),
        }) as never,
      ),
    );
    expect(getByText('Mods')).not.toBeNull();
    expect(getByText('A list of mods')).not.toBeNull();
    expect(getByText('optional control')).not.toBeNull();
  });
});
