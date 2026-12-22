import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ToolTextareaWidget } from '../FormWidgets';

const TEXT_TOOLS = { ToolInsertText: ['✪', '🅟'] };

function renderWidget(overrides: Record<string, unknown> = {}) {
  const onChange = vi.fn();
  const utils = render(
    React.createElement(ToolTextareaWidget as React.ComponentType<Record<string, unknown>>, {
      id: 'root_notes',
      value: 'abc',
      onChange,
      options: { rows: 15, textTools: TEXT_TOOLS },
      registry: { widgets: {} },
      ...overrides,
    } as Record<string, unknown>)
  );
  return { onChange, ...utils };
}

describe('fase-7 3.8 — ToolTextareaWidget text-tool toolbar and auto-height textarea', () => {
  it('renders shadcn textarea with the text-tool toolbar and ignores forced rows: 15', () => {
    renderWidget();
    const textarea = document.getElementById('root_notes') as HTMLTextAreaElement;
    expect(textarea).not.toBeNull();
    expect(textarea.value).toBe('abc');
    expect(textarea.getAttribute('rows')).toBe('3');
    expect(textarea.className).toContain('rounded-md');
    expect(textarea.className).not.toContain('form-control');

    const toolbar = screen.getByRole('toolbar');
    expect(toolbar.getAttribute('aria-label')).toBe('Insert text symbol');
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(2);
    expect(buttons[0].getAttribute('aria-label')).toBe('Insert ✪');
    expect(buttons[0].getAttribute('type')).toBe('button');
    expect(buttons[0].textContent).toBe('✪');
  });

  it('inserts a symbol into the textarea and reports the updated value', () => {
    const { onChange } = renderWidget();
    const textarea = document.getElementById('root_notes') as HTMLTextAreaElement;
    textarea.setSelectionRange(3, 3);

    fireEvent.click(screen.getByRole('button', { name: 'Insert ✪' }));
    expect(textarea.value).toBe('abc✪');
    expect(onChange).toHaveBeenCalledWith('abc✪');
  });

  it('grows with its content up to a maximum height', () => {
    const scrollHeightSpy = vi
      .spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get')
      .mockReturnValue(120);
    try {
      const { rerender } = renderWidget();
      const textarea = document.getElementById('root_notes') as HTMLTextAreaElement;
      expect(textarea.style.height).toBe('120px');
      expect(textarea.style.overflowY).toBe('hidden');

      scrollHeightSpy.mockReturnValue(900);
      rerender(
        React.createElement(ToolTextareaWidget as React.ComponentType<Record<string, unknown>>, {
          id: 'root_notes',
          value: 'abc'.repeat(300),
          onChange: () => { /* noop */ },
          options: { rows: 15, textTools: TEXT_TOOLS },
          registry: { widgets: {} },
        } as Record<string, unknown>)
      );
      expect(textarea.style.height).toBe('320px');
      expect(textarea.style.overflowY).toBe('auto');
    } finally {
      scrollHeightSpy.mockRestore();
    }
  });

  it('renders without a text-tool toolbar when no textTools are configured', () => {
    renderWidget({ options: { rows: 15 } });
    expect(screen.queryByRole('toolbar')).toBeNull();
    expect(document.getElementById('root_notes')).not.toBeNull();
  });
});
