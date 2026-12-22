import { asNumber } from '@rjsf/utils';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { SectionHeading } from './SectionHeading';

export interface StatPropertySchema {
  type?: string;
  title?: string;
  description?: string;
  default?: unknown;
  minimum?: number;
  maximum?: number;
  [key: string]: unknown;
}

export interface StatsWidgetProps {
  schema?: {
    title?: string;
    description?: string;
    properties?: Record<string, StatPropertySchema>;
    required?: string[];
    [key: string]: unknown;
  };
  uiSchema?: Record<string, unknown>;
  formData?: Record<string, unknown>;
  errorSchema?: Record<string, unknown>;
  fieldPathId?: { $id?: string; path?: Array<string | number> };
  idSchema?: { $id?: string };
  onChange?: (value: Record<string, unknown>, path?: Array<string | number>) => void;
  disabled?: boolean;
  readonly?: boolean;
  [key: string]: unknown;
}

function orderedKeys(properties: Record<string, StatPropertySchema>, uiSchema?: Record<string, unknown>): string[] {
  const declared = uiSchema?.['ui:order'];
  const keys = Object.keys(properties);
  if (!Array.isArray(declared)) return keys;
  const ordered = declared.filter((key): key is string => typeof key === 'string' && key in properties);
  const rest = keys.filter((key) => !ordered.includes(key));
  return [...ordered, ...rest];
}

function errorList(node: unknown): string[] {
  if (!node || typeof node !== 'object') return [];
  const errors = (node as Record<string, unknown>).__errors;
  return Array.isArray(errors) ? errors.filter((entry): entry is string => typeof entry === 'string') : [];
}

function isOutOfBounds(value: unknown, schema: StatPropertySchema): boolean {
  if (value === undefined || value === null || value === '') return false;
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) return false;
  if (typeof schema.minimum === 'number' && numeric < schema.minimum) return true;
  if (typeof schema.maximum === 'number' && numeric > schema.maximum) return true;
  return false;
}

/**
 * RJSF custom field for the `stats` object (fase-7 Decision 5).
 * Renders a 3×2 grid on desktop (2×3 below md) of compact numeric inputs, ordered by
 * `ui:order` when present and otherwise by schema property order. Schema `minimum`/`maximum`
 * are applied to the native inputs and reflected in `aria-invalid`; values are passed to
 * RJSF unchanged so validation stays the schema's responsibility.
 */
export function StatsWidget(props: StatsWidgetProps) {
  const { schema = {}, uiSchema, formData, errorSchema, fieldPathId, idSchema, onChange, disabled, readonly } = props;
  const properties = schema.properties ?? {};
  const keys = orderedKeys(properties, uiSchema);
  const current = (formData && typeof formData === 'object' ? formData : {}) as Record<string, unknown>;
  const baseId = fieldPathId?.$id ?? idSchema?.$id ?? 'root_stats';
  const title = schema.title ?? 'Statistics';
  const errorRecord = (errorSchema && typeof errorSchema === 'object' ? errorSchema : {}) as Record<string, unknown>;

  const handleChange = (key: string, raw: string) => {
    const value = raw === '' ? undefined : asNumber(raw);
    onChange?.({ ...current, [key]: value }, fieldPathId?.path);
  };

  return (
    <div className="flex min-w-0 flex-col gap-2" data-testid="stats-widget">
      <SectionHeading>{title}</SectionHeading>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3" data-testid="stats-grid">
        {keys.map((key) => {
          const statSchema = properties[key] ?? {};
          const inputId = `${baseId}_${key}`;
          const rawValue = current[key] !== undefined ? current[key] : statSchema.default;
          const displayValue = rawValue === undefined || rawValue === null ? '' : String(rawValue);
          const schemaErrors = errorList(errorRecord[key]);
          const boundsError = isOutOfBounds(rawValue, statSchema);
          const invalid = schemaErrors.length > 0 || boundsError;
          const errorText = schemaErrors[0];
          return (
            <div key={key} className="flex min-w-0 flex-col gap-1" data-stat={key}>
              <Label htmlFor={inputId} className="text-xs font-medium">
                {statSchema.title ?? key}
              </Label>
              <Input
                id={inputId}
                name={key}
                type="number"
                inputMode="numeric"
                step={statSchema.type === 'integer' ? 1 : 'any'}
                min={typeof statSchema.minimum === 'number' ? statSchema.minimum : undefined}
                max={typeof statSchema.maximum === 'number' ? statSchema.maximum : undefined}
                value={displayValue}
                onChange={(event) => handleChange(key, event.target.value)}
                disabled={disabled}
                readOnly={readonly}
                aria-invalid={invalid || undefined}
                aria-describedby={errorText ? `${inputId}-error` : undefined}
                className={cn('h-8', invalid && 'border-destructive focus-visible:ring-destructive/30')}
              />
              {errorText && (
                <span id={`${inputId}-error`} className="text-xs text-destructive">
                  {errorText}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default StatsWidget;
