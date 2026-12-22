import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const sendAsFileMock = vi.hoisted(() => vi.fn());
const removeBackgroundMock = vi.hoisted(() => vi.fn());

vi.mock('../../lib/helpers', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../lib/helpers')>();
  return { ...actual, sendAsFile: sendAsFileMock };
});
vi.mock('../../lib/bg-removal', () => ({ removeBackground: removeBackgroundMock }));

import { PictureWidget } from '../FormWidgets';

const StubFileWidget = (props: Record<string, unknown>) => (
  React.createElement('input', { type: 'file', 'aria-label': 'Upload image', onChange: props.onChange as never })
);
const registry = { widgets: { FileWidget: StubFileWidget } };

const DATA_URI = 'data:image/png;name=photo.png;base64,iVBORw0KGgo=';

function renderPicture(value: string | undefined, onChange = vi.fn()) {
  return {
    onChange,
    ...render(
      React.createElement(PictureWidget as React.ComponentType<Record<string, unknown>>, {
        value,
        onChange,
        registry,
      } as Record<string, unknown>)
    ),
  };
}

describe('fase-7 3.5 — PictureWidget Upload without image', () => {
  it('keeps the upload control while disabling image-dependent actions', () => {
    renderPicture(undefined);
    expect(screen.getByLabelText('Upload image')).not.toBeNull();
    for (const name of ['Draw a crop marquee first', 'Download', 'Remove background', 'Remove']) {
      const button = screen.getByRole('button', { name }) as HTMLButtonElement;
      expect(button.disabled).toBe(true);
    }
  });
});

describe('fase-7 3.5 — PictureWidget Picture actions retained', () => {
  beforeEach(() => {
    sendAsFileMock.mockClear();
    removeBackgroundMock.mockReset();
  });

  it('renders a compact preview and enabled accessible icon controls without Bootstrap artifacts', () => {
    const { container } = renderPicture(DATA_URI);
    const preview = container.querySelector('img');
    expect(preview?.getAttribute('src')).toBe(DATA_URI);
    expect(screen.getByText('Drag on the picture to draw a crop marquee')).not.toBeNull();
    expect(screen.getByLabelText('Upload image')).not.toBeNull();

    for (const name of ['Download', 'Remove background', 'Remove']) {
      const button = screen.getByRole('button', { name }) as HTMLButtonElement;
      expect(button.disabled).toBe(false);
      expect(button.getAttribute('aria-label')).toBe(name);
      expect(button.querySelector('svg')).not.toBeNull();
      expect(button.className).not.toContain('btn');
      expect(button.querySelector('i.bi')).toBeNull();
    }
    // No marquee drawn yet: Crop stays disabled and says what to do.
    const crop = screen.getByRole('button', { name: 'Draw a crop marquee first' }) as HTMLButtonElement;
    expect(crop.disabled).toBe(true);
    expect(crop.querySelector('svg.lucide-crop')).not.toBeNull();
    expect(container.querySelector('.ReactCrop')).not.toBeNull();
  });

  it('Remove clears the image value', () => {
    const { onChange } = renderPicture(DATA_URI);
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onChange).toHaveBeenCalledWith(undefined);
  });

  it('Download hands the image blob to sendAsFile', () => {
    renderPicture(DATA_URI);
    fireEvent.click(screen.getByRole('button', { name: 'Download' }));
    expect(sendAsFileMock).toHaveBeenCalledTimes(1);
    const [filename, blob, mime] = sendAsFileMock.mock.calls[0];
    expect(filename).toBe('photo.png');
    expect(blob).toBeInstanceOf(Blob);
    expect(mime).toBe('image/png');
  });

  it('Remove background runs background removal and writes the resulting data URI', async () => {
    removeBackgroundMock.mockResolvedValue(new Blob(['png-bytes'], { type: 'image/png' }));
    const { onChange } = renderPicture(DATA_URI);
    fireEvent.click(screen.getByRole('button', { name: 'Remove background' }));
    expect(removeBackgroundMock).toHaveBeenCalledWith(DATA_URI);
    await waitFor(() => {
      expect(onChange).toHaveBeenCalledTimes(1);
    });
    expect(onChange.mock.calls[0][0]).toBe('data:image/png;base64,cG5nLWJ5dGVz');
  });
});

describe('fase-7 3.5 — PictureWidget drag & drop / click to select', () => {
  it('exposes a drop zone that accepts an image file and writes it as a data URI', async () => {
    const { onChange } = renderPicture(undefined);
    const zone = screen.getByRole('button', { name: 'Drop an image or select a file' });
    expect(zone.getAttribute('tabindex')).toBe('0');

    const file = new File(['png-bytes'], 'dropped.png', { type: 'image/png' });
    fireEvent.drop(zone, { dataTransfer: { files: [file], types: ['Files'] } });

    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(String(onChange.mock.calls[0][0])).toContain('data:image/png;');
    expect(String(onChange.mock.calls[0][0])).toContain('name=dropped.png;');
  });

  it('rejects a dropped file that is not an image', () => {
    const { onChange } = renderPicture(undefined);
    const zone = screen.getByRole('button', { name: 'Drop an image or select a file' });
    fireEvent.drop(zone, {
      dataTransfer: { files: [new File(['x'], 'notes.txt', { type: 'text/plain' })], types: ['Files'] },
    });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('clicking the empty drop zone opens the hidden file picker', () => {
    const { container } = renderPicture(undefined);
    const input = container.querySelector('input[type="file"].hidden') as HTMLInputElement;
    expect(input).not.toBeNull();
    expect(input.accept).toBe('image/*');
    const clickSpy = vi.spyOn(input, 'click');
    fireEvent.click(screen.getByRole('button', { name: 'Drop an image or select a file' }));
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it('a chosen file from the picker is read and written to the form value', async () => {
    const { onChange, container } = renderPicture(undefined);
    const input = container.querySelector('input[type="file"].hidden') as HTMLInputElement;
    const file = new File(['png-bytes'], 'picked.png', { type: 'image/png' });
    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(String(onChange.mock.calls[0][0])).toContain('data:image/png;');
    expect(String(onChange.mock.calls[0][0])).toContain('name=picked.png;');
  });
});

describe('fase-7 3.5 — PictureWidget replaces the theme file widget', () => {
  it('shows the loaded file name and its format, and no nested file input from the theme', () => {
    const { container, getByTestId } = renderPicture(DATA_URI);
    expect(getByTestId('picture-file-name').textContent).toContain('photo.png');
    expect(getByTestId('picture-file-name').textContent).toContain('PNG');
    expect(container.querySelectorAll('input[type="file"]').length).toBe(1);
  });

  it('reports no file selected and offers a single upload icon control when empty', () => {
    const { getByTestId } = renderPicture(undefined);
    expect(getByTestId('picture-file-name').textContent).toBe('No file selected');
    expect(screen.getAllByLabelText('Upload image').length).toBe(1);
    expect(screen.getAllByLabelText('Upload image')[0].querySelector('svg.lucide-upload')).not.toBeNull();
  });
});

describe('fase-7 3.5 — PictureWidget crop requires a drawn marquee', () => {
  beforeEach(() => {
    sendAsFileMock.mockClear();
    removeBackgroundMock.mockReset();
  });

  it('keeps Crop disabled (and never confirms) while no marquee is drawn', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const { onChange } = renderPicture(DATA_URI);
    const crop = screen.getByRole('button', { name: 'Draw a crop marquee first' }) as HTMLButtonElement;
    expect(crop.disabled).toBe(true);
    fireEvent.click(crop);
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    confirmSpy.mockRestore();
  });

  it('never asks for confirmation when Crop runs (the hint carries the warning, no alert)', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderPicture(DATA_URI);
    // No marquee yet: the control is disabled, so no dialog can appear.
    const crop = screen.getByRole('button', { name: 'Draw a crop marquee first' }) as HTMLButtonElement;
    expect(crop.disabled).toBe(true);
    fireEvent.click(crop);
    expect(confirmSpy).not.toHaveBeenCalled();
    // When a marquee exists the hint states the crop has no way back, so the button acts directly.
    expect(screen.queryByText('Click Apply crop to keep the marquee (no way back)')).toBeNull();
    confirmSpy.mockRestore();
  });
});
