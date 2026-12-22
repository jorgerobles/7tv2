import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export interface CompactScalarWidgetProps {
  id?: string;
  name?: string;
  value?: unknown;
  label?: string;
  schema?: {
    type?: string;
    title?: string;
    minimum?: number;
    maximum?: number;
    [key: string]: unknown;
  };
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  rawErrors?: string[];
  placeholder?: string;
  onChange?: (value: unknown) => void;
  onBlur?: (id: string, value: unknown) => void;
  onFocus?: (id: string, value: unknown) => void;
  [key: string]: unknown;
}

/**
 * Compact scalar/numeric widget (fase-7 Decision 5).
 * Used with `ui:label: false` so the label and a bounded-width control share one line inside
 * the field's grid cell (`health`, `ratings`, `cost`, `play`, numeric array item fields).
 */
export function CompactScalarWidget(props: CompactScalarWidgetProps) {
  const { id, name, value, label, schema = {}, disabled, readonly, required, rawErrors = [], placeholder } = props;
  const numeric = schema.type === 'integer' || schema.type === 'number';
  const displayValue = value === undefined || value === null ? '' : String(value);
  const invalid = rawErrors.length > 0;

  return (
    <div className="flex min-w-0 items-center justify-between gap-2" data-testid="compact-scalar">
      <Label htmlFor={id} className="shrink-0 text-sm font-medium">
        {label ?? schema.title ?? name}
      </Label>
      <Input
        id={id}
        name={name}
        type={numeric ? 'number' : 'text'}
        inputMode={numeric ? (schema.type === 'integer' ? 'numeric' : 'decimal') : undefined}
        step={schema.type === 'integer' ? 1 : numeric ? 'any' : undefined}
        min={numeric && typeof schema.minimum === 'number' ? schema.minimum : undefined}
        max={numeric && typeof schema.maximum === 'number' ? schema.maximum : undefined}
        value={displayValue}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        readOnly={readonly}
        aria-invalid={invalid || undefined}
        className={cn(
          'h-8 w-20 max-w-full shrink-0 text-sm',
          invalid && 'border-destructive focus-visible:ring-destructive/30',
        )}
        onChange={(event) => {
          const raw = event.target.value;
          props.onChange?.(raw === '' ? undefined : raw);
        }}
        onBlur={(event) => props.onBlur?.(id ?? '', event.target.value)}
        onFocus={(event) => props.onFocus?.(id ?? '', event.target.value)}
      />
    </div>
  );
}

export default CompactScalarWidget;
