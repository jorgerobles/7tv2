import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { Canvas, INITIAL_VIEW, MAX_SCALE, MIN_SCALE, clampScale, zoomAt } from '../Canvas';

describe('fase-7 — canvas zoom and pan', () => {
  it('clamps zoom to the allowed range', () => {
    expect(clampScale(0.01)).toBe(MIN_SCALE);
    expect(clampScale(99)).toBe(MAX_SCALE);
    expect(clampScale(1.5)).toBe(1.5);
  });

  it('keeps the cursor point fixed while zooming', () => {
    const view = { scale: 1, x: 0, y: 0 };
    const next = zoomAt(view, 2, 100, 50);
    expect(next.scale).toBe(2);
    // canvas point (100,50) maps to itself: x' + 100*2 == 100
    expect(next.x + 100 * next.scale).toBeCloseTo(100);
    expect(next.y + 50 * next.scale).toBeCloseTo(50);
  });

  it('zoom buttons change scale and reset restores the initial view', () => {
    const { getByLabelText, getByText } = render(React.createElement(Canvas, null, React.createElement('div', null, 'cards')));
    expect(getByText('100%')).toBeTruthy();
    fireEvent.click(getByLabelText('Zoom in'));
    expect(getByText('120%')).toBeTruthy();
    fireEvent.click(getByLabelText('Zoom out'));
    expect(getByText('100%')).toBeTruthy();
    fireEvent.click(getByLabelText('Zoom in'));
    fireEvent.click(getByLabelText('Reset zoom'));
    expect(getByText('100%')).toBeTruthy();
  });

  it('wheel zoom updates the stage transform', () => {
    const { container } = render(React.createElement(Canvas, null, React.createElement('div', null, 'cards')));
    const canvas = container.querySelector('.canvas')!;
    const zoomLabel = container.querySelector('.canvas__zoom')!;
    expect(zoomLabel.textContent).toBe('100%');
    fireEvent.wheel(canvas, { deltaY: -200, clientX: 10, clientY: 10 });
    expect(zoomLabel.textContent).not.toBe('100%');
    const stage = container.querySelector('.canvas__stage') as HTMLElement;
    expect(stage.style.getPropertyValue('zoom')).not.toBe('1');
  });

  it('calls onBackgroundClick when the canvas background is clicked', () => {
    const onBackgroundClick = vi.fn();
    const { container } = render(React.createElement(Canvas, { onBackgroundClick, children: React.createElement('div', null, 'cards') }));
    fireEvent.click(container.querySelector('.canvas')!);
    expect(onBackgroundClick).toHaveBeenCalledTimes(1);
  });

  it('exposes the initial view', () => {
    expect(INITIAL_VIEW).toEqual({ scale: 1, x: 0, y: 0 });
  });
});
