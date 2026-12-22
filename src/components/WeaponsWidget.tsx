import { asNumber } from '@rjsf/utils';
import { Plus, PlusCircle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { SectionHeading } from './SectionHeading';

type JsonObject = Record<string, unknown>;

export interface WeaponPropertySchema {
  type?: string;
  title?: string;
  description?: string;
  default?: unknown;
  enum?: unknown[];
  minimum?: number;
  maximum?: number;
  properties?: Record<string, WeaponPropertySchema>;
  [key: string]: unknown;
}

export interface WeaponsWidgetProps {
  schema?: {
    title?: string;
    description?: string;
    type?: string;
    items?: WeaponPropertySchema;
    maxItems?: number;
    minItems?: number;
    [key: string]: unknown;
  };
  uiSchema?: Record<string, unknown>;
  formData?: unknown;
  errorSchema?: Record<string, unknown>;
  fieldPathId?: { $id?: string; path?: Array<string | number> };
  idSchema?: { $id?: string };
  onChange?: (value: unknown[], path?: Array<string | number>) => void;
  registry?: {
    schemaUtils?: {
      retrieveSchema?: (schema: unknown, formData?: unknown) => unknown;
      getDefaultFormState?: (schema: unknown) => unknown;
    };
  };
  disabled?: boolean;
  readonly?: boolean;
  [key: string]: unknown;
}

const EMPTY_SELECT = '__empty__';

const FIELD_SPANS: Record<string, string> = {
  type: 'col-span-6 md:col-span-2',
  attack: 'col-span-6 md:col-span-3',
  range: 'col-span-4 md:col-span-2',
  strike: 'col-span-4 md:col-span-2',
  effects: 'col-span-4 md:col-span-3',
};

const DEFAULT_FIELD_SPAN = 'col-span-6 md:col-span-3';

function isObject(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function errorList(node: unknown): string[] {
  if (!node || typeof node !== 'object') return [];
  const errors = (node as JsonObject).__errors;
  return Array.isArray(errors) ? errors.filter((entry): entry is string => typeof entry === 'string') : [];
}

function errorAt(node: unknown, path: Array<string | number>): string | undefined {
  let current: unknown = node;
  for (const segment of path) {
    if (!isObject(current)) return undefined;
    current = current[String(segment)];
  }
  return errorList(current)[0];
}

function defaultValueForSchema(schema: WeaponPropertySchema | undefined): unknown {
  if (!schema) return undefined;
  if (schema.default !== undefined) return schema.default;
  if (schema.enum && schema.enum.length > 0) return schema.enum[0];
  if (schema.properties) {
    const out: JsonObject = {};
    for (const [key, property] of Object.entries(schema.properties)) {
      out[key] = defaultValueForSchema(property);
    }
    return out;
  }
  switch (schema.type) {
    case 'array':
      return [];
    case 'boolean':
      return false;
    case 'integer':
    case 'number':
      return 0;
    case 'object':
      return {};
    case 'string':
    default:
      return '';
  }
}

function buildDefaultWeapon(schema: WeaponsWidgetProps['schema'], registry: WeaponsWidgetProps['registry']): unknown {
  const itemSchema = isObject(schema?.items) ? (schema!.items as WeaponPropertySchema) : {};
  const schemaUtils = registry?.schemaUtils;
  if (schemaUtils?.retrieveSchema && schemaUtils?.getDefaultFormState) {
    try {
      const retrieved = schemaUtils.retrieveSchema(itemSchema);
      const defaults = schemaUtils.getDefaultFormState(retrieved);
      if (defaults !== undefined) return defaults;
    } catch {
      // Fall through to the local default builder if the registry stub cannot resolve defaults.
    }
  }
  return defaultValueForSchema(itemSchema);
}

function orderedFieldKeys(properties: Record<string, WeaponPropertySchema>, itemUiSchema: unknown): string[] {
  const keys = Object.keys(properties);
  const declared = isObject(itemUiSchema) ? itemUiSchema['ui:order'] : undefined;
  if (!Array.isArray(declared)) return keys;
  const ordered = declared.filter((key): key is string => typeof key === 'string' && key in properties);
  const rest = keys.filter((key) => !ordered.includes(key));
  return [...ordered, ...rest];
}

function isNumericSchema(schema: WeaponPropertySchema): boolean {
  return schema.type === 'integer' || schema.type === 'number';
}

interface WeaponFieldProps {
  id: string;
  name: string;
  schema: WeaponPropertySchema;
  value: unknown;
  error?: string;
  errorNode?: unknown;
  disabled?: boolean;
  readonly?: boolean;
  onChange: (value: unknown) => void;
}

function WeaponScalarInput({
  id,
  schema,
  value,
  error,
  disabled,
  readonly,
  onChange,
}: Omit<WeaponFieldProps, 'name'>) {
  const numeric = isNumericSchema(schema);
  const displayValue = value === undefined || value === null ? '' : String(value);
  return (
    <Input
      id={id}
      type={numeric ? 'number' : 'text'}
      inputMode={numeric ? (schema.type === 'integer' ? 'numeric' : 'decimal') : undefined}
      step={schema.type === 'integer' ? 1 : numeric ? 'any' : undefined}
      min={numeric && typeof schema.minimum === 'number' ? schema.minimum : undefined}
      max={numeric && typeof schema.maximum === 'number' ? schema.maximum : undefined}
      value={displayValue}
      onChange={(event) => {
        const raw = event.target.value;
        onChange(numeric ? (raw === '' ? undefined : asNumber(raw)) : raw);
      }}
      disabled={disabled}
      readOnly={readonly}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      className={cn('h-8 text-sm', error && 'border-destructive focus-visible:ring-destructive/30')}
    />
  );
}

function WeaponField({ id, name, schema, value, error, errorNode, disabled, readonly, onChange }: WeaponFieldProps) {
  const label = schema.title ?? name;
  const enumOptions = Array.isArray(schema.enum) ? schema.enum : undefined;

  if (enumOptions) {
    const selected = value === undefined || value === null ? '' : String(value);
    return (
      <>
        <Label htmlFor={id} className="text-xs font-medium text-muted-foreground">
          {label}
        </Label>
        <Select
          value={selected === '' ? EMPTY_SELECT : selected}
          onValueChange={(next) => onChange(next === EMPTY_SELECT ? '' : next)}
          disabled={disabled || readonly}
        >
          <SelectTrigger
            id={id}
            aria-label={label}
            aria-invalid={error ? true : undefined}
            className={cn('h-8 text-sm', error && 'border-destructive')}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {enumOptions.map((option, index) => {
              const optionValue = option === undefined || option === null ? '' : String(option);
              return (
                <SelectItem key={`${optionValue}-${index}`} value={optionValue === '' ? EMPTY_SELECT : optionValue}>
                  {optionValue === '' ? '—' : optionValue}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
        {error && (
          <span id={`${id}-error`} className="text-xs text-destructive">
            {error}
          </span>
        )}
      </>
    );
  }

  if (schema.properties) {
    return (
      <>
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <div className="grid grid-cols-2 gap-1">
          {Object.entries(schema.properties).map(([subKey, subSchema]) => {
            const subId = `${id}_${subKey}`;
            const subValue = isObject(value) ? value[subKey] : undefined;
            const subError = errorAt(errorNode, [subKey]);
            return (
              <div key={subKey} className="flex min-w-0 flex-col gap-0.5">
                <Label htmlFor={subId} className="text-[10px] leading-none text-muted-foreground">
                  {subSchema.title ?? subKey}
                </Label>
                <WeaponScalarInput
                  id={subId}
                  schema={subSchema}
                  value={subValue}
                  error={subError}
                  disabled={disabled}
                  readonly={readonly}
                  onChange={(next) => {
                    const current = isObject(value) ? value : {};
                    onChange({ ...current, [subKey]: next });
                  }}
                />
                {subError && (
                  <span id={`${subId}-error`} className="text-xs text-destructive">
                    {subError}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </>
    );
  }

  return (
    <>
      <Label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </Label>
      <WeaponScalarInput
        id={id}
        schema={schema}
        value={value}
        error={error}
        disabled={disabled}
        readonly={readonly}
        onChange={onChange}
      />
      {error && (
        <span id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </span>
      )}
    </>
  );
}

/**
 * RJSF custom field for the `weapons` array (fase-7 Decision 5).
 * Renders one compact 12-column row/block per weapon with type, attack, range, strike and
 * effects controls plus add/remove buttons. Item defaults come from the registry's schema
 * utils (same as RJSF's ArrayField) so the document structure stays identical.
 */
export function WeaponsWidget(props: WeaponsWidgetProps) {
  const { schema = {}, uiSchema, formData, errorSchema, fieldPathId, idSchema, onChange, registry, disabled, readonly } = props;
  const weapons = Array.isArray(formData) ? formData : [];
  const itemSchema = isObject(schema.items) ? (schema.items as WeaponPropertySchema) : {};
  const properties = itemSchema.properties ?? {};
  const itemUiSchema = isObject(uiSchema) ? uiSchema.items : undefined;
  const fieldKeys = orderedFieldKeys(properties, itemUiSchema);
  const baseId = fieldPathId?.$id ?? idSchema?.$id ?? 'root_weapons';
  const title = schema.title ?? 'Weapons';
  const errorRecord = isObject(errorSchema) ? errorSchema : {};
  const uiOptions = isObject(uiSchema) ? uiSchema['ui:options'] : undefined;
  const options = isObject(uiOptions) ? uiOptions : {};
  const maxItems = typeof schema.maxItems === 'number' ? schema.maxItems : undefined;
  const atMax = maxItems !== undefined && weapons.length >= maxItems;
  const canAdd = !disabled && !readonly && options.addable !== false && !atMax;
  const removable = options.removable !== false;

  const emitChange = (next: unknown[]) => {
    onChange?.(next, fieldPathId?.path);
  };

  const handleAdd = () => {
    emitChange([...weapons, buildDefaultWeapon(schema, registry)]);
  };

  const handleRemove = (index: number) => {
    emitChange(weapons.filter((_, itemIndex) => itemIndex !== index));
  };

  const handleFieldChange = (index: number, key: string, value: unknown) => {
    const next = [...weapons];
    const currentItem = isObject(weapons[index]) ? (weapons[index] as JsonObject) : {};
    next[index] = { ...currentItem, [key]: value };
    emitChange(next);
  };

  return (
    <div className="flex min-w-0 flex-col gap-2" data-testid="weapons-widget">
      <SectionHeading data-testid="weapons-title">{title}</SectionHeading>
      {weapons.length === 0 && <p className="text-xs text-muted-foreground">No weapons</p>}
      <div className="flex flex-col gap-2">
        {weapons.map((weapon, index) => {
          const item = isObject(weapon) ? weapon : {};
          const itemErrors = errorRecord[String(index)];
          return (
            <div key={index} className="rounded-md border border-dashed border-border bg-muted/20 p-3" data-testid="weapon-item">
              <div className="flex items-end gap-2">
                <div className="grid min-w-0 flex-1 grid-cols-12 gap-2">
                  {fieldKeys.map((key) => {
                    const propertySchema = properties[key] ?? {};
                    const fieldId = `${baseId}_${index}_${key}`;
                    const fieldNode = isObject(itemErrors) ? (itemErrors as JsonObject)[key] : undefined;
                    const fieldError = errorList(fieldNode)[0];
                    return (
                      <div
                        key={key}
                        className={cn(
                          'flex min-w-0 flex-col gap-1',
                          FIELD_SPANS[key] ?? DEFAULT_FIELD_SPAN,
                        )}
                        data-weapon-field={key}
                      >
                        <WeaponField
                          id={fieldId}
                          name={key}
                          schema={propertySchema}
                          value={item[key]}
                          error={fieldError}
                          errorNode={fieldNode}
                          disabled={disabled}
                          readonly={readonly}
                          onChange={(next) => handleFieldChange(index, key, next)}
                        />
                      </div>
                    );
                  })}
                </div>
                {removable && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 text-destructive hover:text-destructive"
                    aria-label={`Remove weapon ${index + 1}`}
                    title="Remove weapon"
                    disabled={disabled || readonly}
                    onClick={() => handleRemove(index)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {canAdd && (
        <div className="rjsf-array-item-add mt-1 flex justify-end">
          {/* Same markup as the array templates' AddButton (default size, outline, PlusCircle),
              so every "Add Item" in the editor looks and measures the same. */}
          <Button
            type="button"
            variant="outline"
            id={`${baseId}__add`}
            className="rjsf-array-item-add w-fit gap-2 px-3"
            onClick={handleAdd}
            disabled={disabled || readonly}
          >
            <PlusCircle className="size-4" aria-hidden="true" />
            Add Item
          </Button>
        </div>
      )}
    </div>
  );
}

export default WeaponsWidget;
