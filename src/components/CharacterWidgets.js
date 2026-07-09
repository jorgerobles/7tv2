import { useState, useEffect, useCallback } from 'react'
import { Accordion, Badge, Button, Form, InputGroup } from 'react-bootstrap'
import Yaml from 'js-yaml';
import { readContext } from '../lib/helpers'
import { Marked } from './Ui'
import { getProperty } from 'dot-prop';
import { useAppDispatch } from '../store/hooks'
import { characterNew } from '../store'
import { useTraitData } from '../hooks/useTraitData'


const PROFILES = readContext(require.context('../data/casts'))
const SFX = readContext(require.context('../data/sfx', true, /v[0-9]+-sfx/))
const SQ = readContext(require.context('../data/sfx', true, /v[0-9]+-sq/))

const loadContext = (context) => {
    const fileName = (file) => file.replace(/(^\.\/)|(\.yaml$)/gi, '').replace(/_/gi, " ")
    return Promise.all(Object.entries(context).map(([file, path]) => {
        return fetch(path).then((response) => {
            return response.text().then(function (txt) {
                return { [fileName(file)]: Yaml.safeLoadAll(txt) }
            })
        })
    }))
}

const parseTrait = (label, text) => {
    let trait = {}
    if (typeof text === 'string') {
        trait.description = text
    } else {
        trait = Object.assign({}, text)
    }
    trait.cost = trait.cost || 0
    if (!trait.name) trait.name = label
    return trait;
}

function TraitSelect({ placeholder = "Select item to add", loader, widget, groupFilter, traitFilter }) {
    const { data, loading } = useTraitData(loader)
    const [value, setValue] = useState(null)

    const handleClick = useCallback((e) => {
        if (!value) return;
        let formData = widget.formData;
        widget.onChange([...formData, value], { validate: false })
    }, [value, widget])

    return <Form.Group>
        <InputGroup>
            <Form.Select
                placeholder={placeholder}
                defaultValue=""
                onChange={e => { setValue(JSON.parse(e.target.value)) }}
            >
                <option>{placeholder}</option>
                {!loading && Object.entries(data).filter(groupFilter || (() => true)).map((entry, i) => {
                    let [group, item] = entry;
                    return <optgroup key={i} label={group}>
                        {Object.entries(item).filter(traitFilter || (() => true)).map((sfx_entry, j) => {
                            let [label, value] = sfx_entry;
                            return <option key={j} value={JSON.stringify(parseTrait(label, value))}>{value.category} - {label}</option>
                        })}
                    </optgroup>
                })}
            </Form.Select>
            <InputGroup.Text><Button variant="success" onClick={handleClick}>Add</Button></InputGroup.Text>
        </InputGroup>
    </Form.Group>
}

export function SFXSelect(props) {
    const loader = useCallback(() =>
        loadContext(SFX)
            .then(data => data.reduce((c, i) => Object.assign(c, { ...i }), {}))
            .then(data => Object.entries(data).reduce((c, i) => {
                let [index, item] = i;
                return Object.assign(c, { [index]: item.pop() })
            }, {})), [])

    return <TraitSelect {...props} placeholder="Select SFX to add" loader={loader} />
}

export function SQSelect(props) {
    const loader = useCallback(() =>
        loadContext(SQ)
            .then(data => data.reduce((c, i) => Object.assign(c, { ...i }), {}))
            .then(data => Object.entries(data).reduce((c, i) => {
                let [index, item] = i;
                return Object.assign(c, { [index]: item.pop() })
            }, {})), [])

    return <TraitSelect {...props} placeholder="Select Star quality to add" loader={loader} />
}

export function ModSelect(props) {
    const loader = useCallback(() =>
        fetch(require('../data/mods.yaml')).then((response) => {
            return response.text().then(function (txt) {
                return Yaml.safeLoad(txt) || {}
            })
        }), [])

    const groupFilter = useCallback((i) => {
        let type = getProperty(props.widget.formContext, "type", null)
        if (type) {
            type = Object.keys(type)[0];
            return i[0].search(new RegExp("^" + type, "gi")) > -1;
        }
        return true;
    }, [props.widget])

    return <TraitSelect {...props} placeholder="Select Mod to add" loader={loader} groupFilter={groupFilter} />
}

export function ProfileSelector() {
    const dispatch = useAppDispatch()
    const [casting, setCasting] = useState({})

    useEffect(() => {
        loadContext(PROFILES)
            .then((data) => data.reduce((c, i) => Object.assign(c, { ...i })))
            .then((result) => setCasting(result))
    }, [])

    const fromTemplate = useCallback((item) => {
        dispatch(characterNew(
            Object.assign({}, item, { name: item.name, profile: item.name })
        ))
    }, [dispatch])

    return <div className="profileSelector">
        <h4>Select a character or Create new</h4>
        <Accordion>
            {Object.entries(casting).map((entry, i) => {
                let [key, chr] = entry;
                return <Accordion.Item eventKey={String(i)} key={i}>
                    <Accordion.Header>{key}</Accordion.Header>
                    <Accordion.Body>
                        <div className="listing">{Object.entries(chr).map(
                            (item, j) => {
                                let [name, char] = item;
                                return <MiniCard character={item} key={j} onClick={e => fromTemplate(char)} />
                            }
                        )}</div>
                    </Accordion.Body>
                </Accordion.Item>
            })}
        </Accordion>
    </div>
}

export function MiniCard({ character, onClick }) {
    let [idx, item] = character;
    return <dl className={"miniCard "}>
        <dt>{item.name} {item.ratings ? `(${item.ratings})` : ''} {item.__card ? '' : <Badge bg="warning">Incomplete</Badge>}
            <Button variant='primary' size="sm" onClick={onClick}>+</Button></dt>
        <dd><Marked md={item.description} /></dd>
    </dl>
}
