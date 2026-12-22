import { describe, it, expect, vi } from 'vitest';
import { useState } from 'react';
import { render, fireEvent } from '@testing-library/react';
import { WeaponsWidget } from '../WeaponsWidget';

const weaponsSchema = {
  title: 'Weapons',
  type: 'array',
  items: {
    type: 'object',
    properties: {
      type: { type: 'string', title: 'Type', default: '', enum: ['', 'Melee', 'Range', 'Presence'] },
      attack: { type: 'string', title: 'Attack', default: '' },
      effects: { type: 'string', title: 'Effects', default: '' },
      range: { type: 'integer', title: 'Range', default: 0 },
      strike: { type: 'integer', title: 'Strike', default: 0 },
    },
  },
};

const weapon = { type: 'Melee', attack: 'Punch', range: 0, strike: 1, effects: '' };

function makeProps(overrides: Record<string, unknown> = {}) {
  return {
    schema: weaponsSchema,
    uiSchema: {
      'ui:field': 'weaponsWidget',
      items: { 'ui:order': ['type', 'attack', 'range', 'strike', 'effects'] },
    },
    formData: [weapon],
    fieldPathId: { $id: 'root_weapons', path: ['weapons'] },
    errorSchema: {},
    onChange: vi.fn(),
    ...overrides,
  };
}

describe('fase-7 3.2 — compact weapons editor', () => {
  it('groups all weapon fields in one compact block in ui:order', () => {
    const { getAllByTestId, getByLabelText, getByRole } = render(
      <WeaponsWidget {...makeProps()} />,
    );

    const blocks = getAllByTestId('weapon-item');
    expect(blocks).toHaveLength(1);
    const block = blocks[0];
    const fields = Array.from(block.querySelectorAll('[data-weapon-field]')).map((el) =>
      el.getAttribute('data-weapon-field'),
    );
    expect(fields).toEqual(['type', 'attack', 'range', 'strike', 'effects']);

    expect(getByRole('combobox', { name: 'Type' })).not.toBeNull();
    expect((getByLabelText('Attack') as HTMLInputElement).value).toBe('Punch');
    expect((getByLabelText('Range') as HTMLInputElement).type).toBe('number');
    expect((getByLabelText('Strike') as HTMLInputElement).value).toBe('1');
    expect((getByLabelText('Effects') as HTMLInputElement).value).toBe('');
  });

  it('edits multiple fields while preserving the weapon document structure', () => {
    const changes: Array<{ value: unknown[]; path?: Array<string | number> }> = [];

    function Harness() {
      const [weapons, setWeapons] = useState<unknown[]>([weapon]);
      return (
        <WeaponsWidget
          {...makeProps({
            formData: weapons,
            onChange: (value: unknown[], path?: Array<string | number>) => {
              changes.push({ value, path });
              setWeapons(value);
            },
          })}
        />
      );
    }

    const { getByLabelText } = render(<Harness />);
    fireEvent.change(getByLabelText('Attack'), { target: { value: 'Kick' } });
    fireEvent.change(getByLabelText('Range'), { target: { value: '3' } });
    fireEvent.change(getByLabelText('Strike'), { target: { value: '2' } });
    fireEvent.change(getByLabelText('Effects'), { target: { value: 'Stun' } });

    const last = changes[changes.length - 1];
    expect(last.path).toEqual(['weapons']);
    expect(last.value).toHaveLength(1);
    const item = last.value[0] as Record<string, unknown>;
    expect(item).toEqual({ ...weapon, attack: 'Kick', range: 3, strike: 2, effects: 'Stun' });
    expect(Object.keys(item).sort()).toEqual(Object.keys(weapon).sort());
  });

  it('adds a weapon with the same default document structure', () => {
    const onChange = vi.fn();
    const { getByRole } = render(
      <WeaponsWidget {...makeProps({ formData: [], onChange })} />,
    );
    fireEvent.click(getByRole('button', { name: /add item/i }));

    expect(onChange).toHaveBeenCalledTimes(1);
    const [value, path] = onChange.mock.calls[0];
    expect(path).toEqual(['weapons']);
    expect(value).toHaveLength(1);
    expect(value[0]).toEqual({ type: '', attack: '', range: 0, strike: 0, effects: '' });
  });

  it('removes the selected weapon and keeps the remaining document structure', () => {
    const second = { type: 'Range', attack: 'Pistol', range: 10, strike: 0, effects: '' };
    const onChange = vi.fn();
    const { getAllByTestId, getByRole } = render(
      <WeaponsWidget {...makeProps({ formData: [weapon, second], onChange })} />,
    );

    expect(getAllByTestId('weapon-item')).toHaveLength(2);
    fireEvent.click(getByRole('button', { name: 'Remove weapon 1' }));
    expect(onChange).toHaveBeenCalledWith([second], ['weapons']);
  });

  it('keeps object-shaped effects (vehicle_large) as an object with its subkeys', () => {
    const vehicleLargeSchema = {
      title: 'Weapons',
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string', title: 'Type', default: '', enum: ['', 'Melee', 'Range', 'Drive'] },
          attack: { type: 'string', title: 'Attack', default: '' },
          range: { type: 'integer', title: 'Range', default: 0 },
          strike: { type: 'integer', title: 'Strike', default: 0 },
          effects: {
            type: 'object',
            title: 'Effects',
            properties: {
              attacker: { type: 'string', title: 'Attacker', default: '' },
              defender: { type: 'string', title: 'Defender', default: '' },
            },
          },
        },
      },
    };
    const onChange = vi.fn();
    const item = { type: 'Drive', attack: 'Ram', range: 0, strike: 1, effects: { attacker: 'a', defender: 'd' } };
    const { getByLabelText } = render(
      <WeaponsWidget
        {...makeProps({
          schema: vehicleLargeSchema,
          items: undefined,
          formData: [item],
          onChange,
        })}
      />,
    );

    fireEvent.change(getByLabelText('Defender'), { target: { value: 'x' } });
    expect(onChange).toHaveBeenCalledWith(
      [{ ...item, effects: { attacker: 'a', defender: 'x' } }],
      ['weapons'],
    );
  });
});
