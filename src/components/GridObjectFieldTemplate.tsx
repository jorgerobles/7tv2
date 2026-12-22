import type { ComponentType, ReactNode } from 'react';
import { Templates } from '@rjsf/shadcn';
import {
  buttonId,
  canExpand,
  descriptionId,
  getTemplate,
  getUiOptions,
  titleId,
} from '@rjsf/utils';
import { cn } from '@/lib/utils';
import { EditorSections, type EditorSectionField } from './EditorSections';

// The theme's stock ObjectFieldTemplate — used for nested objects and array-item objects.
// We MUST delegate to it (rather than re-implement object rendering) for objects that are not
// the form root, e.g. array-item objects whose `fieldPathId` shape and rendering the theme
// handles correctly. Re-wrapping every object broke array items in v6 ("path is not iterable") —
// see fase-6 design notes.
const DefaultObjectFieldTemplate = Templates.ObjectFieldTemplate as unknown as ComponentType<Record<string, unknown>>;

export const SHORT_FIELD_SPAN = 6;
export const TALL_FIELD_SPAN = 12;
const MAX_SPAN = 12;

/** Widgets that always occupy a full row regardless of the field's schema type. */
const TALL_WIDGETS = new Set(['textarea', 'toolTextareaWidget', 'pictureWidget', 'iconCheckboxes', 'checkboxes']);

// Tailwind needs literal class names in source; map spans instead of interpolating.
const MD_COL_SPAN: Record<number, string> = {
  1: 'md:col-span-1',
  2: 'md:col-span-2',
  3: 'md:col-span-3',
  4: 'md:col-span-4',
  5: 'md:col-span-5',
  6: 'md:col-span-6',
  7: 'md:col-span-7',
  8: 'md:col-span-8',
  9: 'md:col-span-9',
  10: 'md:col-span-10',
  11: 'md:col-span-11',
  12: 'md:col-span-12',
};

export type GridSpans = Record<string, number>;

type PropertySchema = {
  type?: string | string[];
  format?: string;
  enum?: unknown[];
  properties?: Record<string, unknown>;
};

function isArrayType(type: PropertySchema['type']): boolean {
  return Array.isArray(type) ? type.includes('array') : type === 'array';
}

function isObjectType(type: PropertySchema['type']): boolean {
  return Array.isArray(type) ? type.includes('object') : type === 'object';
}

/**
 * Compact default span for a field without a declared `ui:options.grid` entry:
 * tall fields (multiline text, arrays, image, icon groups, stats/objects, weapons) span the full
 * row; short scalars (string/number/boolean/enum selects) take half width.
 */
export function defaultSpanForField(propertySchema: unknown, fieldUiSchema: unknown): number {
  const schema = (propertySchema ?? {}) as PropertySchema;
  const uiSchema = (fieldUiSchema ?? {}) as Record<string, unknown>;
  const widget = typeof uiSchema['ui:widget'] === 'string' ? uiSchema['ui:widget'] : undefined;

  if (widget && TALL_WIDGETS.has(widget)) return TALL_FIELD_SPAN;
  if (isArrayType(schema.type)) return TALL_FIELD_SPAN;
  if (schema.format === 'data-url') return TALL_FIELD_SPAN;
  if (isObjectType(schema.type)) {
    // Enum objects (e.g. vehicle_large `type`) render as a select and stay compact.
    return schema.enum ? SHORT_FIELD_SPAN : TALL_FIELD_SPAN;
  }
  if (schema.properties) return TALL_FIELD_SPAN;
  return SHORT_FIELD_SPAN;
}

/** Resolves a field's span: declared `ui:options.grid[name]` wins, else the compact default. */
export function resolveFieldSpan(
  name: string,
  grid: GridSpans | undefined,
  propertySchema: unknown,
  fieldUiSchema: unknown,
): number {
  const declared = grid?.[name];
  if (typeof declared === 'number' && Number.isFinite(declared)) {
    return Math.min(MAX_SPAN, Math.max(1, Math.round(declared)));
  }
  return defaultSpanForField(propertySchema, fieldUiSchema);
}

/** 12-column grid cell classes: single column below md, `span` columns on md and up. */
export function gridCellClassName(span: number): string {
  const clamped = Math.min(MAX_SPAN, Math.max(1, Math.round(span)));
  return `col-span-12 ${MD_COL_SPAN[clamped]}`;
}

interface GridObjectFieldTemplateProps {
  title?: string;
  description?: string;
  properties: Array<{ name: string; content: ReactNode; hidden?: boolean }>;
  required?: boolean;
  uiSchema?: Record<string, unknown>;
  errorSchema?: unknown;
  fieldPathId?: { $id?: string; path?: Array<string | number> };
  schema?: any;
  formData?: Record<string, unknown>;
  optionalDataControl?: ReactNode;
  onAddProperty?: () => void;
  onChange?: (value: unknown, path?: Array<string | number>, errorSchema?: unknown, id?: string) => void;
  disabled?: boolean;
  readonly?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  registry: any;
  [key: string]: unknown;
}

/**
 * Renders one property of a `ui:options.flatten` nested object as if it were a root field: RJSF's
 * `SchemaField` runs against the root form data, so `onChange` writes to `root[parent][child]`.
 * `fieldPathId` is mandatory in RJSF v6 (it carries `$id` and the change path), so it is built here.
 *
 * The JSX element (not a direct call) is what keeps SchemaField a component: calling it inline made
 * React treat its hooks as part of this template ("Invalid hook call" → crash).
 */
function NestedField(props: {
  registry: Record<string, any>;
  onChange?: (value: unknown, path?: Array<string | number>, errorSchema?: unknown, id?: string) => void;
  parentId: string;
  parentName: string;
  parentPath: Array<string | number>;
  childName: string;
  schema: Record<string, unknown>;
  uiSchema: Record<string, unknown>;
  value: unknown;
  rootSchema?: Record<string, unknown>;
}) {
  const { registry, parentId, parentName, parentPath, childName, schema, uiSchema, value, rootSchema, onChange } = props;
  const SchemaField = registry.fields?.SchemaField as ComponentType<Record<string, unknown>> | undefined;
  if (!SchemaField) return null;
  const separator = registry.globalFormOptions?.idSeparator ?? '_';
  const path = [...parentPath, parentName, childName];
  // RJSF's field onChange is mandatory: it receives (value, path, errorSchema, id).
  // RJSF's ObjectField does not forward its `onChange` to ObjectFieldTemplate, so nested fields write
  // through the path-based setter the editor installs on `formContext`.
  const setAtPath = (registry.formContext as { setAtPath?: (path: Array<string | number>, value: unknown) => void } | undefined)?.setAtPath;
  const handleChange = (next: unknown, _path?: Array<string | number>, errorSchema?: unknown, id?: string) => {
    if (onChange) {
      onChange(next, path, errorSchema, id);
      return;
    }
    setAtPath?.(path, next);
  };
  const $id = [parentId, parentName, childName].join(separator);
  return (
    <SchemaField
      name={childName}
      schema={schema}
      uiSchema={uiSchema}
      formData={value}
      registry={registry}
      rootSchema={rootSchema}
      fieldPathId={{ $id, path }}
      onChange={handleChange}
      onBlur={() => undefined}
      onFocus={() => undefined}
      idSchema={{ $id }}
      idPrefix={$id.slice(0, $id.length - childName.length).replace(/[^_]+_$/, (m) => m.slice(0, -1))}
      idSeparator={separator}
    />
  );
}

export function GridObjectFieldTemplate(props: GridObjectFieldTemplateProps) {
  const path = props.fieldPathId?.path;
  const isRoot = Array.isArray(path) && path.length === 0;

  // Nested objects and array-item objects keep the theme's default rendering.
  if (!isRoot) {
    return <DefaultObjectFieldTemplate {...(props as Record<string, unknown>)} />;
  }

  const {
    title,
    description,
    properties,
    required,
    uiSchema,
    errorSchema,
    fieldPathId,
    schema,
    formData,
    optionalDataControl,
    onAddProperty,
    disabled,
    readonly,
    registry,
  } = props;

  const uiOptions = getUiOptions(uiSchema as never) as Record<
    string,
    string | number | boolean | object | unknown[] | null | undefined
  >;
  const grid = (uiOptions.grid && typeof uiOptions.grid === 'object' ? uiOptions.grid : undefined) as
    | GridSpans
    | undefined;
  const schemaProperties: Record<string, unknown> = schema?.properties ?? {};
  const uiSchemaRecord = (uiSchema ?? {}) as Record<string, unknown>;

  const TitleFieldTemplate = getTemplate('TitleFieldTemplate', registry, uiOptions);
  const DescriptionFieldTemplate = getTemplate('DescriptionFieldTemplate', registry, uiOptions);
  const showOptionalDataControlInTitle = !readonly && !disabled;
  const AddButton = registry.templates.ButtonTemplates.AddButton as ComponentType<Record<string, unknown>>;

  const fields: EditorSectionField[] = properties.flatMap<EditorSectionField>((element) => {
    // A nested object marked `ui:options.flatten` contributes its own properties to the root grid,
    // so e.g. `__custom.genres` and `__custom.tint` sit in the same rows as `genres` and `__theme`
    // instead of being buried inside a full-width "Custom" block.
    const elementUi = uiSchemaRecord[element.name] as Record<string, unknown> | undefined;
    const elementOptions = getUiOptions(elementUi as never) as Record<string, unknown>;
    if (elementOptions.flatten && schemaProperties[element.name]) {
      const nestedSchema = schemaProperties[element.name] as Record<string, any>;
      // Only the children the uiSchema actually declares: a flattened object must not resurrect a
      // property that was removed from the editor uiSchema (e.g. `__custom.genres`, now part of the
      // genres widget).
      const declaredChildren = Object.keys(elementUi ?? {}).filter((key) => {
        if (key.startsWith('ui:') || key === 'additionalProperties') return false;
        return Boolean(nestedSchema.properties?.[key]);
      });
      return declaredChildren.map((childName) => {
        const name = `${element.name}.${childName}`;
        const childSchema = nestedSchema.properties[childName];
        const childUi = (elementUi?.[childName] as Record<string, unknown> | undefined) ?? {};
        const span = resolveFieldSpan(name, grid, childSchema, childUi);
        const value = (formData as Record<string, any> | undefined)?.[element.name]?.[childName];
        const startsRow = (childUi['ui:options'] as Record<string, unknown> | undefined)?.newRow === true;
        return {
          name,
          content: (
            <NestedField
              registry={registry}
              onChange={props.onChange as never}
              parentId={fieldPathId?.$id ?? 'root'}
              parentName={element.name}
              parentPath={(fieldPathId?.path as Array<string | number> | undefined) ?? []}
              childName={childName}
              schema={childSchema}
              uiSchema={childUi}
              value={value}
              rootSchema={props.schema}
            />
          ),
          hidden: element.hidden,
          className: cn(gridCellClassName(span), startsRow && 'md:col-start-1'),
        };
      });
    }

    const span = resolveFieldSpan(element.name, grid, schemaProperties[element.name], uiSchemaRecord[element.name]);
    const startsRow = elementOptions.newRow === true;
    return [{
      name: element.name,
      content: element.content,
      hidden: element.hidden,
      className: cn(gridCellClassName(span), startsRow && 'md:col-start-1'),
    }];
  });

  return (
    <>
      {title && (
        <TitleFieldTemplate
          id={titleId(fieldPathId as never)}
          title={title}
          required={required}
          schema={schema}
          uiSchema={uiSchema}
          registry={registry}
          optionalDataControl={showOptionalDataControlInTitle ? optionalDataControl : undefined}
        />
      )}
      {description && (
        <DescriptionFieldTemplate
          id={descriptionId(fieldPathId as never)}
          description={description}
          schema={schema}
          uiSchema={uiSchema}
          registry={registry}
        />
      )}
      {!showOptionalDataControlInTitle ? optionalDataControl : undefined}
      <EditorSections
        // Reset section state when the edited character/card type changes.
        key={`${String(formData?.__card ?? '')}:${String(formData?.id ?? '')}`}
        fields={fields}
        errorSchema={errorSchema}
        rootId={fieldPathId?.$id ?? 'root'}
      />
      {canExpand(schema, uiSchema as never, formData) && (
        <div className="mt-2 flex justify-end">
          <AddButton
            id={buttonId(fieldPathId as never, 'add')}
            onClick={onAddProperty}
            disabled={disabled || readonly}
            className="rjsf-object-property-expand"
            uiSchema={uiSchema}
            registry={registry}
          />
        </div>
      )}
    </>
  );
}

export default GridObjectFieldTemplate;
