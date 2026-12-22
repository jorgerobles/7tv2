import { useCallback, useEffect, useState } from 'react';
import { Slider } from '@/components/ui/slider';

// Card tint: the theme's RangeWidget renders a bare slider with the value as a stray text node and no
// label, which reads as an empty control. This widget keeps the slider but shows the current value
// and the label inline, so "Theme + Card tint" can share one row.
export interface TintWidgetProps {
  id?: string;
  value?: unknown;
  schema?: { minimum?: number; maximum?: number; description?: string; title?: string };
  onChange?: (value: number | undefined, path?: Array<string | number>) => void;
  fieldPathId?: { path?: Array<string | number> };
  registry?: { globalFormOptions?: { idSeparator?: string } };
  onBlur?: (id: string, value: number | undefined) => void;
  onFocus?: (id: string, value: number | undefined) => void;
  disabled?: boolean;
  readonly?: boolean;
  [key: string]: unknown;
}

function pathFromId(id: string | undefined, separator: string): Array<string | number> | undefined {
  if (!id) return undefined;
  const parts = id.split(separator).filter((part) => part && part !== 'root');
  return parts.length > 0 ? parts : undefined;
}

export function TintWidget({ id, value, schema, onChange, onBlur, onFocus, disabled, readonly, fieldPathId, registry }: TintWidgetProps) {
  const separator = registry?.globalFormOptions?.idSeparator ?? '_';
  const min = typeof schema?.minimum === 'number' ? schema.minimum : 0;
  const max = typeof schema?.maximum === 'number' ? schema.maximum : 360;
  const external = typeof value === 'number' && Number.isFinite(value) ? value : min;
  // Controlled locally so the thumb follows the drag even before the form data round-trips.
  const [current, setCurrent] = useState(external);
  useEffect(() => {
    setCurrent(external);
  }, [external]);

  const handleChange = useCallback(
    (next: number[]) => {
      const degrees = next[0];
      if (typeof degrees !== 'number') return;
      setCurrent(degrees);
      // RJSF v6 treats a change without a path as root-level and replaces the whole form data, so the
      // field path is taken from `fieldPathId` when present, else rebuilt from the widget id
      // (`root___custom_tint` → ['__custom', 'tint']).
      const path = fieldPathId?.path ?? pathFromId(id, separator);
      onChange?.(degrees, path);
    },
    [onChange, fieldPathId],
  );

  return (
    <div className="flex flex-col gap-1" data-testid="tint-widget">
      <div className="flex items-center gap-2">
        <Slider
          id={id}
          value={[current]}
          min={min}
          max={max}
          step={1}
          disabled={disabled || readonly}
          onValueChange={handleChange}
          onBlur={() => onBlur?.(id ?? '', current)}
          onFocus={() => onFocus?.(id ?? '', current)}
          aria-label={schema?.title ?? 'Card tint'}
          aria-valuetext={`${current}°`}
          className="flex-1"
        />
        <output
          htmlFor={id}
          data-testid="tint-value"
          className="w-10 shrink-0 text-right text-xs tabular-nums text-muted-foreground"
        >
          {current}°
        </output>
      </div>
    </div>
  );
}

export default TintWidget;
