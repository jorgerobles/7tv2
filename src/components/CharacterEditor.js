import { useCallback } from 'react'
import { Button } from 'react-bootstrap'

import Form from '@rjsf/core';
import validator from '@rjsf/validator-ajv8';

import '../assets/editor.css'
import {
    CollapseObjectField,
    IconCheckboxes,
    ObjectSelectField,
    PictureWidget,
    ToolArrayField,
    ToolTextareaWidget
} from './FormWidgets'
import { ModSelect, ProfileSelector, SFXSelect, SQSelect } from './CharacterWidgets'
import { useAppSelector } from '../store/hooks'

const diff = (arr1, arr2) => {
    return arr2.filter(function (i) { return arr1.indexOf(i) < 0; });
}

const log = (type) => console.log.bind(console, type);

const SfxArrayField = ToolArrayField([<SFXSelect />])
const SQArrayField = ToolArrayField([<SQSelect />])
const ModArrayField = ToolArrayField([<ModSelect />])

export function CharacterEditor({ characterId, onChange }) {
    const cast = useAppSelector((state) => state.character.cast)
    const character = cast.find((item) => item.id == characterId)

    const handleChange = useCallback((data) => {
        if (onChange) onChange(data)
    }, [onChange])

    if (!character)
        return <div className="paper characterEditor"><div style={{ margin: 20 }}><ProfileSelector /></div></div>;

    const card = character.__card.toLowerCase();
    const uiSchema = require('../data/' + card + '-uischema.json')
    const schema = require('../data/' + card + '-schema.json');

    const widgets = {
        toolTextareaWidget: ToolTextareaWidget,
        pictureWidget: PictureWidget,
        iconCheckboxes: IconCheckboxes
    }
    const fields = {
        collapseObjectField: CollapseObjectField,
        sfxArrayField: SfxArrayField,
        sqArrayField: SQArrayField,
        modArrayField: ModArrayField,
        objectSelectField: ObjectSelectField,
    }
    return <div className="paper characterEditor">
        <div style={{ margin: 20 }}>
            <Form schema={schema}
                onChange={handleChange}
                onSubmit={log("submitted")}
                onError={log("errors")}
                uiSchema={uiSchema}
                liveValidate
                formData={character}
                formContext={character}
                widgets={widgets}
                fields={fields}
                validator={validator}
            ><Button variant="danger" block type="submit">Validate</Button></Form>
        </div>
    </div>
}


