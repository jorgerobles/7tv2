import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ImagePlus, Pencil, Plus, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { PictureWidget } from '@/components/FormWidgets';

// Single genres widget: the 7TV glyph grid and the user's custom icons live in the same control, so a
// custom genre is just one more tile in its "Custom" row.
//
// Two panes:
//   - left: the 7TV glyph groups + the "Custom" row of icons and the upload `+`,
//   - right (edit mode only): the whole image editor (upload, crop, download, remove background,
//     delete) for the selected custom icon.
// When the field is wide enough the panes sit side by side; in a narrow sidebar the editor floats
// beside the widget (portal, fixed) instead of stacking under the tiles.
//
// Outside edit mode every tile is a toggle: a custom tile is active when its icon is applied to the
// card, and toggling it off never deletes it from the library. Edit mode (pencil / check) is the
// only place icons can be edited or removed.

type WidgetProps = Record<string, unknown>;

export interface IconCheckboxValue {
  name?: string;
  category?: string;
  chr?: string;
  src?: string;
}

interface GenreWidgetProps extends WidgetProps {
  /** Selected 7TV genres (objects from the widget, legacy plain names from old casts). */
  value?: (IconCheckboxValue | string)[];
  options?: { enumOptions?: { value: IconCheckboxValue }[] };
  /** Custom genre icon library stored on the character (`__custom.genres`). */
  customGenres?: unknown;
  /** Custom icons currently applied to the card (`__custom.activeGenres`). */
  activeGenres?: unknown;
  /** One atomic write for both lists (two separate writes in one event would drop the first one). */
  onCustomUpdate?: (patch: { genres?: string[]; activeGenres?: string[] }) => void;
}

/** Accepts the current string form and legacy `{ src }` entries; drops anything without an image. */
function normalizeCustomIcons(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((entry) => {
      if (typeof entry === 'string') return entry;
      if (entry && typeof entry === 'object' && typeof (entry as { src?: unknown }).src === 'string') {
        return (entry as { src: string }).src;
      }
      return '';
    })
    .filter((src) => src.length > 0);
}

/** Matches a stored genre (object or legacy plain name) against an enum option. */
function sameGenre(current: IconCheckboxValue | string, item: IconCheckboxValue): boolean {
  if (typeof current === 'string') {
    return current.toLowerCase() === String(item.name ?? '').toLowerCase();
  }
  return current.name === item.name && current.chr === item.chr;
}

export function GenresWidget(props: GenreWidgetProps) {
  const {
    value,
    options,
    customGenres,
    activeGenres,
    onCustomUpdate,
    disabled,
    readonly,
  } = props;
  const [editing, setEditing] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [wide, setWide] = useState(true);
  const [anchor, setAnchor] = useState<{ left: number; top: number } | null>(null);
  const layoutRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Side-by-side needs real room: the editor's action row alone is ~200px wide.
  useEffect(() => {
    const node = layoutRef.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const measure = () => setWide(node.clientWidth >= 460);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const enumOptions = options?.enumOptions ?? [];
  const library = useMemo(() => normalizeCustomIcons(customGenres), [customGenres]);
  const active = useMemo(() => {
    const fromActive = normalizeCustomIcons(activeGenres);
    return activeGenres === undefined ? library : fromActive;
  }, [activeGenres, library]);
  const locked = Boolean(disabled || readonly);

  const groups = useMemo(() => {
    const map = new Map<string, { hash: string; item: IconCheckboxValue }[]>();
    for (const option of enumOptions) {
      const category = typeof option.value.category === 'string' ? option.value.category : 'other';
      const list = map.get(category) ?? [];
      list.push({ hash: `${category}:${option.value.chr ?? ''}`, item: option.value });
      map.set(category, list);
    }
    return [...map.entries()];
  }, [enumOptions]);

  const selected = (Array.isArray(value) ? value : []) as (IconCheckboxValue | string)[];
  const selectedIndex = editing && editIndex !== null && editIndex < library.length ? editIndex : null;
  const floating = editing && !wide && !locked;

  // Floating editor: pin it just right of the tiles, following resize/scroll of the editor pane.
  useEffect(() => {
    if (!floating) return;
    const place = () => {
      const rect = layoutRef.current?.getBoundingClientRect();
      if (!rect) return;
      const width = 248;
      const left = Math.max(8, Math.min(rect.right + 8, window.innerWidth - width - 8));
      const top = Math.max(8, Math.min(rect.top, window.innerHeight - 120));
      setAnchor({ left, top });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [floating]);

  const toggleGenre = useCallback(
    (item: IconCheckboxValue) => {
      const present = selected.some((current) => sameGenre(current, item));
      const next = present ? selected.filter((current) => !sameGenre(current, item)) : [...selected, item];
      (props.onChange as (v: (IconCheckboxValue | string)[]) => void)(next);
    },
    [props, selected],
  );

  /** Toggles one custom icon on the card (never deletes it from the library). */
  const toggleCustom = useCallback(
    (src: string) => {
      const isOn = active.includes(src);
      const next = isOn ? active.filter((entry) => entry !== src) : [...active, src];
      onCustomUpdate?.({ activeGenres: next });
    },
    [active, onCustomUpdate],
  );

  const addCustomIcon = useCallback(
    (file: File | undefined | null) => {
      if (!file || !onCustomUpdate) return;
      const reader = new FileReader();
      reader.onload = () => {
        const src = String(reader.result || '');
        if (!src) return;
        const nextLibrary = [...library, src];
        // A freshly uploaded icon starts applied to the card; both lists go in one write.
        onCustomUpdate({ genres: nextLibrary, activeGenres: [...active, src] });
        // In edit mode the new icon opens straight in the image editor.
        if (editing) setEditIndex(nextLibrary.length - 1);
      };
      reader.readAsDataURL(file);
    },
    [active, editing, library, onCustomUpdate],
  );

  const removeCustomIcon = useCallback(
    (index: number) => {
      const src = library[index];
      onCustomUpdate?.({
        genres: library.filter((_, position) => position !== index),
        activeGenres: active.filter((entry) => entry !== src),
      });
      setEditIndex(null);
    },
    [active, library, onCustomUpdate],
  );

  // The image editor edits the icon in place: a new data URI replaces it (keeping its active
  // state), a missing value deletes it.
  const replaceCustomIcon = useCallback(
    (index: number, next: string | undefined) => {
      if (!next) {
        removeCustomIcon(index);
        return;
      }
      const previous = library[index];
      onCustomUpdate?.({
        genres: library.map((entry, position) => (position === index ? next : entry)),
        activeGenres: previous && active.includes(previous)
          ? active.map((entry) => (entry === previous ? next : entry))
          : active,
      });
    },
    [active, library, onCustomUpdate, removeCustomIcon],
  );

  const tile = (
    key: string,
    label: string,
    isActive: boolean,
    onToggle: () => void,
    content: React.ReactNode,
    onEditClick?: () => void,
    isSelected = false,
  ) => (
    <div key={key} className="relative">
      <div
        role="checkbox"
        aria-checked={isActive}
        aria-label={label}
        title={label}
        aria-disabled={locked || undefined}
        tabIndex={locked ? -1 : 0}
        data-selected={isSelected ? 'true' : undefined}
        onClick={() => {
          if (locked) return;
          if (editing) {
            onEditClick?.();
            return;
          }
          onToggle();
        }}
        onKeyDown={(event) => {
          if (locked) return;
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          if (editing) {
            onEditClick?.();
            return;
          }
          onToggle();
        }}
        className={cn(
          'flex size-8 cursor-pointer items-center justify-center rounded-md border border-input bg-background text-base transition-colors',
          'hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden',
          isActive && 'border-primary bg-primary/10 ring-1 ring-primary',
          editing && !onEditClick && 'cursor-default',
          editing && onEditClick && 'cursor-pointer',
          isSelected && 'border-primary bg-primary/10 ring-2 ring-primary',
          locked && 'cursor-not-allowed opacity-60',
        )}
        data-genre-tile={key}
      >
        {content}
      </div>
    </div>
  );

  const editor = editing && !locked ? (
    <div
      className={cn('genresWidget__editor', floating && 'genresWidget__editor--floating')}
      data-testid="custom-genre-editor"
      style={floating ? { position: 'fixed', left: anchor?.left ?? -9999, top: anchor?.top ?? 0, width: 248, zIndex: 50 } : undefined}
    >
      {selectedIndex !== null ? (
        <div
          className="rounded-md border border-border bg-muted/20 p-2"
          data-testid="custom-genre-manager"
        >
          <PictureWidget
            id={`custom-genre-${selectedIndex}`}
            title="Custom genre"
            value={library[selectedIndex]}
            onChange={(next: unknown) =>
              replaceCustomIcon(selectedIndex, typeof next === 'string' ? next : undefined)
            }
          />
        </div>
      ) : (
        <div
          className="flex h-32 flex-col items-center justify-center gap-1 rounded-md border border-dashed border-border px-3 text-center text-xs text-muted-foreground"
          data-testid="custom-genre-editor-empty"
        >
          <ImagePlus aria-hidden="true" className="size-4" />
          <span>
            {library.length > 0
              ? 'Select a custom icon to edit it'
              : 'Upload a custom icon to edit it'}
          </span>
        </div>
      )}
    </div>
  ) : null;

  return (
    <div className="genresWidget" data-testid="genres-widget">
      <div
        ref={layoutRef}
        className={cn('genresWidget__layout', editing && wide && 'genresWidget__layout--split')}
      >
        <div className="genresWidget__tiles flex flex-col gap-3">
          {groups.map(([category, entries]) => (
            <div key={category} role="group" aria-label={category} className="flex flex-col gap-1">
              <strong className="text-xs font-medium text-muted-foreground capitalize">{category}</strong>
              <div className="flex flex-wrap gap-1">
                {entries.map(({ hash, item }) =>
                  tile(
                    hash,
                    item.name ?? 'genre',
                    selected.some((current) => sameGenre(current, item)),
                    () => toggleGenre(item),
                    <i className={`font-7tv2-${item.category}`} aria-hidden="true">{item.chr}</i>,
                  ),
                )}
              </div>
            </div>
          ))}

          <div role="group" aria-label="Custom genres" className="flex flex-col gap-1" data-testid="custom-genres">
            <div className="flex items-center gap-1">
              <strong className="text-xs font-medium text-muted-foreground">Custom</strong>
              <TooltipProvider delayDuration={200}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className={cn('size-5', editing && 'bg-accent text-accent-foreground')}
                      aria-label={editing ? 'Done editing custom genres' : 'Edit custom genres'}
                      aria-pressed={editing}
                      disabled={locked}
                      onClick={() => {
                        setEditing((prev) => {
                          const next = !prev;
                          if (!next) setEditIndex(null);
                          return next;
                        });
                      }}
                    >
                      {editing ? <Check aria-hidden="true" className="size-3.5" /> : <Pencil aria-hidden="true" className="size-3.5" />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{editing ? 'Done' : 'Edit custom icons'}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {library.map((src, index) =>
                tile(
                  src,
                  'Custom genre',
                  active.includes(src),
                  () => toggleCustom(src),
                  <img src={src} alt="" className="size-4 object-contain" />,
                  () => setEditIndex(index),
                  selectedIndex === index,
                ),
              )}
              {!locked && onCustomUpdate ? (
                <TooltipProvider delayDuration={200}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        className="size-8"
                        aria-label="Add custom genre"
                        title="Add custom genre"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Plus aria-hidden="true" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Upload a custom genre icon</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ) : null}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              aria-hidden="true"
              tabIndex={-1}
              onChange={(event) => {
                addCustomIcon(event.target.files?.[0]);
                event.target.value = '';
              }}
            />
            {library.length === 0 ? (
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <Upload aria-hidden="true" className="size-3" />
                No custom genres yet
              </p>
            ) : null}
          </div>
        </div>

        {floating ? null : editor}
      </div>
      {floating && anchor ? createPortal(editor, document.body) : null}
    </div>
  );
}

export default GenresWidget;
