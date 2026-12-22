import { Fragment, cloneElement, type ComponentType, type ReactElement } from 'react';
import { buttonId, getTemplate, getUiOptions } from '@rjsf/utils';

type P = Record<string, unknown>;

// Overrides @rjsf/shadcn's default ArrayFieldTemplate so array items stack in a compact column
// with the shadcn Add button full-width below the items. Items themselves (including the theme's
// remove/move buttons) are rendered by RJSF and only wrapped here, preserving add/remove behavior.
export function ArrayFieldTemplate(props: P) {
  const {
    canAdd,
    disabled,
    fieldPathId,
    uiSchema,
    items,
    optionalDataControl,
    onAddClick,
    readonly,
    registry,
    required,
    schema,
    title,
  } = props as {
    canAdd?: boolean;
    disabled?: boolean;
    fieldPathId: Parameters<typeof buttonId>[0];
    uiSchema: P;
    items?: ReactElement[];
    optionalDataControl?: unknown;
    onAddClick: (e?: unknown) => void;
    readonly?: boolean;
    registry: P;
    required?: boolean;
    schema: P;
    title?: string;
  };


  const uiOptions = getUiOptions(uiSchema as never) as Record<string, unknown>;
  // Preset pickers injected by ToolArrayField (SFX / SQ / Mod selectors) + the field props they
  // need, so they render under the description instead of below the item list.
  const presetSelects = (uiOptions.presetSelects as ReactElement[] | undefined) ?? [];
  // The pickers expect the original array-field props (`widget`) cloned into them by ToolArrayField.
  const presetWidget = ((uiOptions.presetWidget as { widget?: Record<string, unknown> } | undefined)?.widget) ?? {};
  // Same heading scale as TitleField: nested array titles (Star Quality, Special Effects, Weapons,
  // Models, Mods) are subsections, not page-level headings.
  const TitleTemplate = (getTemplate('ArrayFieldTitleTemplate', registry as never, uiOptions as never)
    || (registry.templates as { TitleFieldTemplate: ComponentType<P> }).TitleFieldTemplate) as ComponentType<P>;
  const DescriptionTemplate = getTemplate('ArrayFieldDescriptionTemplate', registry as never, uiOptions as never) as ComponentType<P>;
  const AddButton = (registry.templates as { ButtonTemplates: { AddButton: ComponentType<P> } }).ButtonTemplates.AddButton;
  const showOptionalDataControlInTitle = !readonly && !disabled;

  // Kind name for the item chrome, e.g. `Star Quality` -> "Star Quality 1", "Star Quality 2"…
  // Prefer the uiSchema override, then the array title, then the field name ("star_quality").
  const arrayKind = String(
    (uiOptions.heading as string | undefined)
      || (uiOptions.title as string | undefined)
      || title
      || (fieldPathId as { path?: unknown[] })?.path?.slice(-1)[0]
      || 'Item',
  );

  // RJSF hands us its own memoized `ArrayFieldItem` element (props: itemKey, index, name,
  // parentUiSchema…), not the evaluated template — cloning `uiSchema` or adding `heading` there is
  // dropped. The one prop it forwards to the item template is `parentUiSchema`, so the kind
  // heading travels that way and ArrayFieldItemTemplate reads it from `parentUiSchema`.
  const itemWithHeading = (item: ReactElement, heading: string) => {
    const itemProps = item.props as Record<string, unknown>;
    if (!('itemKey' in itemProps)) return item;
    const parentUi = (uiSchema ?? {}) as Record<string, unknown>;
    return cloneElement(item as ReactElement<Record<string, unknown>>, {
      parentUiSchema: {
        ...parentUi,
        'ui:options': { ...((parentUi['ui:options'] as Record<string, unknown>) ?? {}), heading },
      },
    });
  };

  return (
    <div className="flex flex-col gap-2">
      {uiOptions.hideTitle ? null : <TitleTemplate
        fieldPathId={fieldPathId}
        title={uiOptions.title || title}
        schema={schema}
        uiSchema={uiSchema}
        required={required}
        registry={registry}
        optionalDataControl={showOptionalDataControlInTitle ? optionalDataControl : undefined}
      />}
      <DescriptionTemplate
        fieldPathId={fieldPathId}
        description={uiOptions.description || schema.description}
        schema={schema}
        uiSchema={uiSchema}
        registry={registry}
      />
      {!showOptionalDataControlInTitle ? (optionalDataControl as ReactElement | undefined) : null}
      {/* Preset pickers (SFX / SQ / Mod) sit right under the description and only add a preset;
          the empty item action stays below the list, as in "Add weapon". Two different actions,
          two different places. */}
      {presetSelects.length > 0 ? (
        <div className="flex flex-col gap-2" data-array-presets="">
          {presetSelects.map((picker, i) => (
            <div key={i} className="min-w-0">
              {cloneElement(picker as ReactElement<Record<string, unknown>>, {
                key: i,
                widget: (presetWidget as Record<string, unknown> | undefined) ?? {},
              })}
            </div>
          ))}
        </div>
      ) : null}
      <div className="flex flex-col gap-2 [&>div:last-child]:border-b-0" data-array-items="">
        {items?.map((item, index) => (
          <Fragment key={(item as { key?: string }).key ?? index}>
            {itemWithHeading(item, `${arrayKind} ${index + 1}`)}
          </Fragment>
        ))}
      </div>
      {canAdd && (
        <div className="rjsf-array-item-add mt-1 flex justify-end">
          <AddButton
            id={buttonId(fieldPathId, 'add')}
            className="rjsf-array-item-add"
            title={typeof uiOptions.addLabel === 'string' ? uiOptions.addLabel : undefined}
            onClick={onAddClick}
            disabled={disabled || readonly}
            uiSchema={uiSchema}
            registry={registry}
          />
        </div>
      )}
    </div>
  );
}

export default ArrayFieldTemplate;
