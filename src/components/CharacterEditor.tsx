import React, { useCallback, useMemo, useRef } from 'react';
// Button variant policy (fase-6): preserved original semantic colors from master —
// success=load/add, warning=download/reset, danger=crop, info=text-tools/pic-download, primary=new/debug.
import { Form } from '@rjsf/shadcn';
import validator from '@rjsf/validator-ajv8';
import '../assets/editor.css';
import {
  CollapseObjectField,
  IconCheckboxes,
  ObjectSelectField,
  PictureWidget,
  ToolArrayField,
  ToolTextareaWidget,
} from './FormWidgets';
import { FieldTemplate } from './FieldTemplate';
import { TitleField } from './TitleField';
import { GridObjectFieldTemplate } from './GridObjectFieldTemplate';
import { ArrayFieldTemplate } from './ArrayFieldTemplate';
import { ArrayFieldItemTemplate } from './ArrayFieldItemTemplate';
import { CompactScalarWidget } from './CompactScalarWidget';
import { GenresWidget } from './GenresWidget';
import { TintWidget } from './TintWidget';
import { StatsWidget } from './StatsWidget';
import { WeaponsWidget } from './WeaponsWidget';
import { ModSelect, ProfileSelector, SFXSelect, SQSelect } from './CharacterWidgets';
import { useAppSelector } from '../store/hooks';
import type { Character } from '../types/character';

const SCHEMAS = import.meta.glob('../data/*-schema.json', { eager: true, import: 'default' }) as Record<string, Record<string, unknown>>;
const UISCHEMAS = import.meta.glob('../data/*-uischema.json', { eager: true, import: 'default' }) as Record<string, Record<string, unknown>>;

const SfxArrayField = ToolArrayField([React.createElement(SFXSelect as React.ComponentType, { key: 'sfx' })]);
const SQArrayField = ToolArrayField([React.createElement(SQSelect as React.ComponentType, { key: 'sq' })]);
const ModArrayField = ToolArrayField([React.createElement(ModSelect as React.ComponentType, { key: 'mod' })]);

// Stable component identity: RJSF gets a fresh `widgets` map on every editor render, and an inline
// arrow function there makes React remount the widget on every form change (losing its edit mode).
// The character's custom genre lists and the writer travel through `formContext`.
function GenresWidgetAdapter(widgetProps: Record<string, unknown>) {
  const registry = widgetProps.registry as { formContext?: Record<string, unknown> } | undefined;
  const context = (registry?.formContext ?? widgetProps.formContext ?? {}) as Record<string, unknown>;
  const customGenres = Array.isArray(context.customGenres) ? (context.customGenres as string[]) : [];
  const activeGenres = Array.isArray(context.activeGenres) ? (context.activeGenres as string[]) : customGenres;
  const onCustomUpdate = context.onCustomUpdate as ((patch: { genres?: string[]; activeGenres?: string[] }) => void) | undefined;
  return (
    <GenresWidget
      {...widgetProps}
      customGenres={customGenres}
      activeGenres={activeGenres}
      onCustomUpdate={onCustomUpdate}
    />
  );
}

export function CharacterEditor({
  characterId,
  onChange,
}: {
  characterId: string | null;
  onChange?: (data: Record<string, unknown>) => void;
}) {
  const cast = useAppSelector((state) => state.character.cast);
  const character = cast.find((item) => item.id === characterId);
  // Latest character for callbacks fired from RJSF's tree (declared before any early return so the
  // hook order never changes between renders).
  const characterRef = useRef(character);
  characterRef.current = character;

  const handleChange = useCallback((data: Record<string, unknown>) => {
    if (onChange) onChange(data);
  }, [onChange]);

  // Custom genre icons live under `__custom.genres`; the genres widget writes them through this hook,
  // declared with the other hooks so the order never changes between renders.
  // `__custom.genres` is the icon library, `__custom.activeGenres` the icons applied to the card.
  const writeCustom = useCallback((patch: { genres?: string[]; activeGenres?: string[] }) => {
    const latest = characterRef.current;
    if (!latest) return;
    const base = JSON.parse(JSON.stringify(latest)) as Record<string, unknown>;
    base.__custom = { ...((base.__custom as Record<string, unknown>) ?? {}), ...patch };
    handleChange({ formData: base });
  }, [handleChange]);
  // Nested grid fields (e.g. `__custom.tint`) sit outside RJSF's own ObjectField tree: they write
  // their value through this path setter, applied to a copy of the current character.
  const formContext = useMemo(() => {
    const base = (character ?? {}) as Record<string, unknown>;
    const setAtPath = (path: Array<string | number>, value: unknown) => {
      const next = JSON.parse(JSON.stringify(base)) as Record<string, unknown>;
      let cursor: Record<string, unknown> = next;
      for (let i = 0; i < path.length - 1; i += 1) {
        const key = String(path[i]);
        if (typeof cursor[key] !== 'object' || cursor[key] === null) cursor[key] = {};
        cursor = cursor[key] as Record<string, unknown>;
      }
      cursor[String(path[path.length - 1])] = value;
      // The parent expects the RJSF change event shape, not the bare character.
      handleChange({ formData: next });
    };
    const custom = (base.__custom as Record<string, unknown> | undefined) ?? {};
    const customGenres = Array.isArray(custom.genres) ? (custom.genres as string[]) : [];
    const activeGenres = Array.isArray(custom.activeGenres) ? (custom.activeGenres as string[]) : customGenres;
    // `formContext` keeps the character's own fields (widgets read them) plus the path setter and the
    // custom genre writer.
    return { ...base, setAtPath, customGenres, activeGenres, onCustomUpdate: writeCustom };
  }, [character, handleChange, writeCustom]);

  if (!character)
    return <div className="paper characterEditor"><div className="p-3"><ProfileSelector /></div></div>;

  const card = character.__card.toLowerCase();
  const schemaKey = Object.keys(SCHEMAS).find(k => k.includes(card + '-schema')) || '';
  const uiSchemaKey = Object.keys(UISCHEMAS).find(k => k.includes(card + '-uischema')) || '';
  const schema: Record<string, unknown> = SCHEMAS[schemaKey] || {};
  const uiSchema: Record<string, unknown> = UISCHEMAS[uiSchemaKey] || {};

  // `profile` is not user-editable metadata: it is only set when the character is created
  // from a cast template (ProfileSelector). Show it read-only only when it came from a
  // chosen profile; hide it otherwise so it is not offered as an editable field.
  const profile = typeof character.profile === 'string' ? character.profile.trim() : '';
  const baseProfileUi = (uiSchema.profile as Record<string, unknown> | undefined) || {};
  const profileUi = profile
    ? { ...baseProfileUi, 'ui:disabled': true }
    : { ...baseProfileUi, 'ui:widget': 'hidden' };
  const effectiveUiSchema = { ...uiSchema, profile: profileUi };

  const widgets: Record<string, unknown> = {
    toolTextareaWidget: ToolTextareaWidget,
    pictureWidget: PictureWidget,
    iconCheckboxes: IconCheckboxes,
    genresWidget: GenresWidgetAdapter,
    compactScalarWidget: CompactScalarWidget,
    tintWidget: TintWidget,
  };
  const fields: Record<string, unknown> = {
    collapseObjectField: CollapseObjectField,
    sfxArrayField: SfxArrayField,
    sqArrayField: SQArrayField,
    modArrayField: ModArrayField,
    objectSelectField: ObjectSelectField,
    statsWidget: StatsWidget,
    weaponsWidget: WeaponsWidget,
  };

  return (
    <div className="paper characterEditor">
      <div className="p-3">
        <Form
          schema={schema}
          validator={validator}
          templates={{
            // The editor is not a submit form: no Submit button, no submit action.
            ButtonTemplates: { SubmitButton: () => null },
            ObjectFieldTemplate: GridObjectFieldTemplate,
            ArrayFieldTemplate,
            ArrayFieldItemTemplate,
            FieldTemplate,
            TitleFieldTemplate: TitleField,
          }}
          {...{
            onChange: handleChange,
            uiSchema: effectiveUiSchema,
            liveValidate: true,
            omitExtraData: false,
            liveOmit: false,
            // Errors are rendered by EditorSections' navigable error list instead of the theme's
            // non-interactive top alert (fase-7 Decision 6).
            showErrorList: false,
            formData: character,
            formContext,
            widgets,
            fields,
          } as any}
        />
      </div>
    </div>
  );
}
