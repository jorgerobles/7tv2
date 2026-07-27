import { useState, useEffect, useCallback } from 'react';
import { Accordion, Badge, Button, Form, InputGroup } from 'react-bootstrap';
import Yaml from 'js-yaml';

import { Marked } from './Ui';
import { getProperty } from 'dot-prop';
import { useAppDispatch } from '../store/hooks';
import { characterNew } from '../store';
import { useTraitData } from '../hooks/useTraitData';
import modsUrl from '../data/mods.yaml?url';

interface Widget {
  formData: Record<string, unknown>[];
  // RJSF v6 field onChange: (newValue, path, errorSchema?, id?). `path` is the field's own
  // path array (e.g. ['special_effects']); omitting it makes the Form treat the change as
  // root-level and replace the entire formData with `newValue`.
  onChange: (value: Record<string, unknown>[], path?: string[], errorSchema?: unknown, id?: string) => void;
  fieldPathId: { id: string; path: string[] };
  formContext?: Record<string, unknown>;
  [key: string]: unknown;
}

interface TraitSelectProps {
  placeholder?: string;
  loader: () => Promise<Record<string, unknown>>;
  widget: Widget;
  groupFilter?: (entry: [string, unknown]) => boolean;
  traitFilter?: (entry: [string, unknown]) => boolean;
}

interface CharacterEntry {
  name?: string;
  ratings?: string;
  __card?: string;
  description?: string;
  profile?: string;
  [key: string]: unknown;
}

const PROFILES = import.meta.glob('../data/casts/**/*.yaml', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const ALL_SFX = import.meta.glob('../data/sfx/**/*.yaml', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const SFX: Record<string, string> = {};
const SQ: Record<string, string> = {};
for (const [key, url] of Object.entries(ALL_SFX)) {
  if (/v[0-9]+-sfx/.test(key)) SFX[key] = url;
  if (/v[0-9]+-sq/.test(key)) SQ[key] = url;
}

const loadContext = (context: Record<string, string>): Promise<Record<string, Record<string, unknown>[]>[]> => {
  const fileName = (file: string) => file.replace(/(^\.\/)|(\.yaml$)/gi, '').replace(/_/gi, ' ');
  return Promise.all(Object.entries(context).map(([file, path]) => {
    return fetch(path).then((response) => {
      return response.text().then(function (txt) {
        return { [fileName(file)]: Yaml.loadAll(txt) as Record<string, unknown>[] };
      });
    });
  }));
};

const parseTrait = (label: string, text: unknown): Record<string, unknown> => {
  const trait: Record<string, unknown> = { cost: 0 };
  if (typeof text === 'string') {
    trait.description = text;
  } else if (text && typeof text === 'object') {
    Object.assign(trait, text);
  }
  trait.cost = (trait.cost as number) || 0;
  if (!trait.name) trait.name = label;
  return trait;
};

function TraitSelect({ placeholder = "Select item to add", loader, widget, groupFilter, traitFilter }: TraitSelectProps) {
  const { data, loading } = useTraitData(loader);
  const [value, setValue] = useState<Record<string, unknown> | null>(null);

  const handleClick = useCallback(() => {
    if (!value) return;
    const formData = widget.formData;
    // RJSF v6 field onChange signature is (newValue, path, errorSchema?, id?). If `path` is
    // omitted, `processPendingChange` treats the change as root-level and replaces the ENTIRE
    // form data with `newValue` (the array) — collapsing the character. Pass the field's own
    // path so the value is set at `special_effects` (etc.) instead.
    widget.onChange([...formData, value], widget.fieldPathId.path);
  }, [value, widget]);

  return (
    <Form.Group>
      <InputGroup>
        <Form.Select
          defaultValue=""
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => { setValue(JSON.parse(e.target.value)); }}
        >
          <option>{placeholder}</option>
          {!loading && Object.entries(data).filter(groupFilter || (() => true)).map((entry, i) => {
            const [group, item] = entry;
            return (
              <optgroup key={i} label={group}>
                {Object.entries(item as Record<string, unknown>).filter(traitFilter || (() => true)).map((sfx_entry, j) => {
                  const [label, traitValue] = sfx_entry;
                  const parsed = parseTrait(label, traitValue);
                  return <option key={j} value={JSON.stringify(parsed)}>{(parsed.category as string) || ''} - {label}</option>;
                })}
              </optgroup>
            );
          })}
        </Form.Select>
        <InputGroup.Text><Button variant="primary" onClick={handleClick}><i className="bi bi-plus-lg" /> Add</Button></InputGroup.Text>
      </InputGroup>
    </Form.Group>
  );
}

export function SFXSelect(props: TraitSelectProps) {
  const loader = useCallback(async () => {
    const data = await loadContext(SFX as Record<string, string>);
    const merged = data.reduce<Record<string, Record<string, unknown>[]>>((c, i) => Object.assign(c, { ...i }), {});
    return Object.entries(merged).reduce<Record<string, Record<string, unknown>>>((c, i) => {
      const [index, item] = i;
      return Object.assign(c, { [index]: item.pop() });
    }, {});
  }, []);

  return <TraitSelect {...props} placeholder="Select SFX to add" loader={loader} />;
}

export function SQSelect(props: TraitSelectProps) {
  const loader = useCallback(async () => {
    const data = await loadContext(SQ as Record<string, string>);
    const merged = data.reduce<Record<string, Record<string, unknown>[]>>((c, i) => Object.assign(c, { ...i }), {});
    return Object.entries(merged).reduce<Record<string, Record<string, unknown>>>((c, i) => {
      const [index, item] = i;
      return Object.assign(c, { [index]: item.pop() });
    }, {});
  }, []);

  return <TraitSelect {...props} placeholder="Select Star quality to add" loader={loader} />;
}

export function ModSelect(props: TraitSelectProps) {
  const loader = useCallback(() =>
    fetch(modsUrl).then((response) => {
      return response.text().then(function (txt) {
        return (Yaml.load(txt) as Record<string, Record<string, unknown>>) || {};
      });
    }), []);

  const groupFilter = useCallback((entry: [string, unknown]) => {
    let type = getProperty(props.widget.formContext, "type", null) as Record<string, unknown> | null;
    if (type) {
      type = Object.keys(type)[0] as unknown as Record<string, unknown>;
      return entry[0].search(new RegExp("^" + String(type), "gi")) > -1;
    }
    return true;
  }, [props.widget]);

  return <TraitSelect {...props} placeholder="Select Mod to add" loader={loader} groupFilter={groupFilter} />;
}

export function ProfileSelector() {
  const dispatch = useAppDispatch();
  const [casting, setCasting] = useState<Record<string, Record<string, CharacterEntry>>>({});

  useEffect(() => {
    (async () => {
      const data = await loadContext(PROFILES as Record<string, string>);
      const merged = data.reduce<Record<string, Record<string, CharacterEntry>>>((c, i) => Object.assign(c, { ...i }), {});
      setCasting(merged);
    })();
  }, []);

  const fromTemplate = useCallback((item: CharacterEntry) => {
    dispatch(characterNew(
      Object.assign({}, item, { name: item.name, profile: item.name })
    ));
  }, [dispatch]);

  return (
    <div className="profileSelector">
      <h4>Select a character or Create new</h4>
      <Accordion>
        {Object.entries(casting).map((entry, i) => {
          const [key, chr] = entry;
          return (
            <Accordion.Item eventKey={String(i)} key={i}>
              <Accordion.Header>{key}</Accordion.Header>
              <Accordion.Body>
                <div className="listing">
                  {Object.entries(chr).map((item, j) => {
                    const [name, char] = item;
                    return <MiniCard character={item} key={j} onClick={() => fromTemplate(char)} />;
                  })}
                </div>
              </Accordion.Body>
            </Accordion.Item>
          );
        })}
      </Accordion>
    </div>
  );
}

export function MiniCard({ character, onClick }: { character: [string, CharacterEntry]; onClick: () => void }) {
  const [, item] = character;
  return (
    <dl className="miniCard">
      <dt>
        {item.name} {item.ratings ? `(${item.ratings})` : ''} {item.__card ? '' : <Badge bg="warning">Incomplete</Badge>}
        <Button variant="primary" size="sm" onClick={onClick} aria-label={`Add ${item.name}`} title={`Add ${item.name}`}><i className="bi bi-plus-lg" /></Button>
      </dt>
      <dd><Marked md={item.description as string} /></dd>
    </dl>
  );
}
