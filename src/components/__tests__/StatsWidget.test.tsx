import { describe, it, expect, vi } from 'vitest';
import { useState } from 'react';
import { render, fireEvent } from '@testing-library/react';
import { StatsWidget } from '../StatsWidget';

const modelStatsSchema = {
  title: 'Statistics',
  type: 'object',
  properties: {
    body: { type: 'integer', title: 'Body', default: 0, minimum: 0, maximum: 6 },
    defence: { type: 'integer', title: 'Defence', default: 0, maximum: 10 },
    fight: { type: 'integer', title: 'Fight', default: 0, minimum: 0, maximum: 6 },
    mind: { type: 'integer', title: 'Mind', default: 0, minimum: 0, maximum: 6 },
    shoot: { type: 'integer', title: 'Shoot', default: 0, minimum: 0, maximum: 6 },
    spirit: { type: 'integer', title: 'Spirit', default: 0, minimum: 0, maximum: 6 },
  },
  required: ['shoot', 'body', 'defence', 'mind', 'fight', 'spirit'],
};

const initialStats = { fight: 1, shoot: 2, defence: 3, mind: 4, body: 5, spirit: 6 };

function makeProps(overrides: Record<string, unknown> = {}) {
  return {
    schema: modelStatsSchema,
    uiSchema: { 'ui:order': ['fight', 'shoot', 'defence', 'mind', 'body', 'spirit'] },
    formData: initialStats,
    fieldPathId: { $id: 'root_stats', path: ['stats'] },
    errorSchema: {},
    onChange: vi.fn(),
    ...overrides,
  };
}

describe('fase-7 3.1 — StatsWidget compact grid', () => {
  it('renders six labelled numeric inputs in ui:order inside a 2-col (3-col md) grid', () => {
    const props = makeProps();
    const { container, getAllByRole, getByLabelText } = render(<StatsWidget {...props} />);

    const grid = container.querySelector('[data-testid="stats-grid"]') as HTMLElement;
    expect(grid).not.toBeNull();
    expect(grid.className).toContain('grid');
    expect(grid.className).toContain('grid-cols-2');
    expect(grid.className).toContain('md:grid-cols-3');

    const inputs = getAllByRole('spinbutton');
    expect(inputs).toHaveLength(6);
    const cells = Array.from(container.querySelectorAll('[data-stat]')).map((el) => el.getAttribute('data-stat'));
    expect(cells).toEqual(['fight', 'shoot', 'defence', 'mind', 'body', 'spirit']);

    const fight = getByLabelText('Fight') as HTMLInputElement;
    expect(fight.type).toBe('number');
    expect(fight.value).toBe('1');
    expect(fight.getAttribute('min')).toBe('0');
    expect(fight.getAttribute('max')).toBe('6');

    const defence = getByLabelText('Defence') as HTMLInputElement;
    expect(defence.getAttribute('max')).toBe('10');
    expect(defence.getAttribute('min')).toBeNull();
  });

  it('updates formData.stats keys while editing multiple stats', () => {
    const changes: Array<{ value: Record<string, unknown>; path?: Array<string | number> }> = [];

    function Harness() {
      const [stats, setStats] = useState<Record<string, unknown>>(initialStats);
      return (
        <StatsWidget
          {...makeProps({
            formData: stats,
            onChange: (value: Record<string, unknown>, path?: Array<string | number>) => {
              changes.push({ value, path });
              setStats(value);
            },
          })}
        />
      );
    }

    const { getByLabelText } = render(<Harness />);
    fireEvent.change(getByLabelText('Fight'), { target: { value: '4' } });
    fireEvent.change(getByLabelText('Shoot'), { target: { value: '5' } });

    expect(changes).toHaveLength(2);
    expect(changes[0].path).toEqual(['stats']);
    expect(changes[1].path).toEqual(['stats']);
    expect(changes[1].value).toEqual({ ...initialStats, fight: 4, shoot: 5 });
    expect(Object.keys(changes[1].value).sort()).toEqual(Object.keys(initialStats).sort());
  });

  it('enforces schema bounds on the input and flags out-of-bounds values', () => {
    const { getByLabelText } = render(<StatsWidget {...makeProps({ formData: { ...initialStats, fight: 9 } })} />);
    const fight = getByLabelText('Fight') as HTMLInputElement;
    expect(fight.getAttribute('max')).toBe('6');
    expect(fight.getAttribute('aria-invalid')).toBe('true');
  });

  it('renders RJSF per-stat error messages from errorSchema', () => {
    const { getByLabelText, getByText } = render(
      <StatsWidget
        {...makeProps({ errorSchema: { fight: { __errors: ['must be <= 6'] } } })}
      />,
    );
    expect(getByText('must be <= 6')).not.toBeNull();
    expect(getByLabelText('Fight').getAttribute('aria-invalid')).toBe('true');
  });

  it('renders vehicle stats in schema order with their bounds', () => {
    const vehicleSchema = {
      title: 'Statistics',
      type: 'object',
      properties: {
        capacity: { type: 'integer', title: 'Capacity', default: 1, minimum: 1 },
        defence: { type: 'integer', title: 'Defence', default: 0, maximum: 10 },
        armour: { type: 'integer', title: 'Armour', default: 0, minimum: 0 },
      },
    };
    const { container, getByLabelText } = render(
      <StatsWidget
        {...makeProps({
          schema: vehicleSchema,
          uiSchema: {},
          formData: { capacity: 2, defence: 1, armour: 0 },
        })}
      />,
    );
    const cells = Array.from(container.querySelectorAll('[data-stat]')).map((el) => el.getAttribute('data-stat'));
    expect(cells).toEqual(['capacity', 'defence', 'armour']);
    expect((getByLabelText('Capacity') as HTMLInputElement).getAttribute('min')).toBe('1');
  });
});
