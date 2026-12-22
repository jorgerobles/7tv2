import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { CompactScalarWidget } from '../CompactScalarWidget';

describe('fase-7 3.3 — CompactScalarWidget', () => {
  it('renders label and a bounded-width numeric control on one line', () => {
    const onChange = vi.fn();
    const { container, getByLabelText } = render(
      <CompactScalarWidget
        id="root_health"
        name="health"
        label="Health"
        value={3}
        schema={{ type: 'integer', title: 'Health', minimum: 1, maximum: 5 }}
        onChange={onChange}
      />,
    );

    const input = getByLabelText('Health') as HTMLInputElement;
    expect(input.id).toBe('root_health');
    expect(input.type).toBe('number');
    expect(input.value).toBe('3');
    expect(input.getAttribute('min')).toBe('1');
    expect(input.getAttribute('max')).toBe('5');

    const wrapper = container.querySelector('[data-testid="compact-scalar"]') as HTMLElement;
    expect(wrapper).not.toBeNull();
    expect(wrapper.className).toContain('flex');
    expect(wrapper.className).toContain('items-center');
    const label = container.querySelector('label') as HTMLLabelElement;
    expect(label.textContent).toBe('Health');
    expect(label.parentElement).toBe(wrapper);
    expect(input.parentElement).toBe(wrapper);

    // Bounded width: the shared Input base `w-full` is merged away by cn/twMerge.
    expect(input.className).toContain('w-20');
    expect(input.className).toContain('max-w-full');
    expect(input.className.split(/\s+/)).not.toContain('w-full');

    fireEvent.change(input, { target: { value: '4' } });
    expect(onChange).toHaveBeenCalledWith('4');
  });

  it('renders string scalars (ratings/play) as text inputs with an inline label', () => {
    const onChange = vi.fn();
    const { getByLabelText } = render(
      <CompactScalarWidget
        id="root_ratings"
        name="ratings"
        label="Ratings"
        value="0"
        schema={{ type: 'string', title: 'Ratings' }}
        onChange={onChange}
      />,
    );

    const input = getByLabelText('Ratings') as HTMLInputElement;
    expect(input.type).toBe('text');
    expect(input.value).toBe('0');
    expect(input.getAttribute('min')).toBeNull();
    expect(input.className).toContain('w-20');

    fireEvent.change(input, { target: { value: '7' } });
    expect(onChange).toHaveBeenCalledWith('7');
  });

  it('flags RJSF errors via aria-invalid', () => {
    const { getByLabelText } = render(
      <CompactScalarWidget
        id="root_cost"
        name="cost"
        label="Cost"
        value={0}
        schema={{ type: 'integer', title: 'Cost' }}
        rawErrors={['must be >= 0']}
        onChange={() => {}}
      />,
    );
    expect(getByLabelText('Cost').getAttribute('aria-invalid')).toBe('true');
  });
});
