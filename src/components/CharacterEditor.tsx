import React, { useCallback } from 'react';
import { Button } from 'react-bootstrap';
import Form from '@rjsf/core';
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
import { ModSelect, ProfileSelector, SFXSelect, SQSelect } from './CharacterWidgets';
import { useAppSelector } from '../store/hooks';
import type { Character } from '../types/character';

const SCHEMAS = import.meta.glob('../data/*-schema.json', { eager: true, import: 'default' }) as Record<string, Record<string, unknown>>;
const UISCHEMAS = import.meta.glob('../data/*-uischema.json', { eager: true, import: 'default' }) as Record<string, Record<string, unknown>>;

const log = (type: string) => console.log.bind(console, type);

const SfxArrayField = ToolArrayField([React.createElement(SFXSelect as React.ComponentType, { key: 'sfx' })]);
const SQArrayField = ToolArrayField([React.createElement(SQSelect as React.ComponentType, { key: 'sq' })]);
const ModArrayField = ToolArrayField([React.createElement(ModSelect as React.ComponentType, { key: 'mod' })]);

export function CharacterEditor({
  characterId,
  onChange,
}: {
  characterId: string | null;
  onChange?: (data: Record<string, unknown>) => void;
}) {
  const cast = useAppSelector((state) => state.character.cast);
  const character = cast.find((item) => item.id === characterId);

  const handleChange = useCallback((data: Record<string, unknown>) => {
    if (onChange) onChange(data);
  }, [onChange]);

  if (!character)
    return <div className="paper characterEditor"><div style={{ margin: 20 }}><ProfileSelector /></div></div>;

  const card = character.__card.toLowerCase();
  const schemaKey = Object.keys(SCHEMAS).find(k => k.includes(card + '-schema')) || '';
  const uiSchemaKey = Object.keys(UISCHEMAS).find(k => k.includes(card + '-uischema')) || '';
  const schema: Record<string, unknown> = SCHEMAS[schemaKey] || {};
  const uiSchema: Record<string, unknown> = UISCHEMAS[uiSchemaKey] || {};

  const widgets: Record<string, unknown> = {
    toolTextareaWidget: ToolTextareaWidget,
    pictureWidget: PictureWidget,
    iconCheckboxes: IconCheckboxes,
  };
  const fields: Record<string, unknown> = {
    collapseObjectField: CollapseObjectField,
    sfxArrayField: SfxArrayField,
    sqArrayField: SQArrayField,
    modArrayField: ModArrayField,
    objectSelectField: ObjectSelectField,
  };

  return (
    <div className="paper characterEditor">
      <div style={{ margin: 20 }}>
        <Form
          schema={schema}
          validator={validator}
          {...{
            onChange: handleChange,
            onSubmit: log("submitted"),
            onError: log("errors"),
            uiSchema,
            liveValidate: true,
            formData: character,
            formContext: character,
            widgets,
            fields,
          } as any}
        >
          <Button variant="danger" type="submit">Validate</Button>
        </Form>
      </div>
    </div>
  );
}
