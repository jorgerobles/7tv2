import React, { useCallback } from 'react';
// Button variant policy (fase-6 design-system): primary = affirmative/submit, secondary = neutral,
// danger = destructive (crop, remove, clear). Avoid info/success/warning unless semantically meaningful.
import { Button, Container } from 'react-bootstrap';
import { Form } from '@rjsf/react-bootstrap';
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
import { GridObjectFieldTemplate } from './GridObjectFieldTemplate';
import { ArrayFieldTemplate } from './ArrayFieldTemplate';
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
    return <div className="paper characterEditor"><Container fluid className="p-3"><ProfileSelector /></Container></div>;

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
      <Container fluid className="p-3">
        <Form
          schema={schema}
          validator={validator}
          templates={{ ObjectFieldTemplate: GridObjectFieldTemplate, ArrayFieldTemplate }}
          {...{
            onChange: handleChange,
            onSubmit: log("submitted"),
            onError: log("errors"),
            uiSchema,
            liveValidate: true,
            omitExtraData: false,
            liveOmit: false,
            formData: character,
            formContext: character,
            widgets,
            fields,
          } as any}
        >
          <Button variant="primary" type="submit"><i className="bi bi-check2" /> Validate</Button>
        </Form>
      </Container>
    </div>
  );
}
