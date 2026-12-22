import { useState, useEffect, useCallback } from 'react';
import Yaml from 'js-yaml';
import { Plus } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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

  const options = useCallback(() => {
    if (loading) return [];
    return Object.entries(data).filter(groupFilter || (() => true)).flatMap(([group, item]) =>
      Object.entries(item as Record<string, unknown>).filter(traitFilter || (() => true)).map(([label, traitValue]) => {
        const parsed = parseTrait(label, traitValue);
        return { group, label, value: JSON.stringify(parsed), text: `${(parsed.category as string) || ''} - ${label}` };
      }),
    );
  }, [data, loading, groupFilter, traitFilter]);

  const entries = options();
  const groups = Array.from(new Set(entries.map((entry) => entry.group)));

  return (
    <div className="flex items-center gap-1.5" data-testid="trait-select">
      <Select
        value={value ? JSON.stringify(value) : undefined}
        onValueChange={(next) => setValue(JSON.parse(next) as Record<string, unknown>)}
        disabled={loading || entries.length === 0}
      >
        <SelectTrigger className="min-w-0 flex-1" aria-label={placeholder}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {groups.map((group) => (
            <div key={group}>
              <div className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{group}</div>
              {entries
                .filter((entry) => entry.group === group)
                .map((entry) => (
                  <SelectItem key={entry.value} value={entry.value}>
                    {entry.text}
                  </SelectItem>
                ))}
            </div>
          ))}
        </SelectContent>
      </Select>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="shrink-0 gap-1"
        onClick={handleClick}
        aria-label={`Add preset: ${placeholder}`}
        title={`Add preset: ${placeholder}`}
      >
        <Plus aria-hidden="true" className="size-4" />
        Add preset
      </Button>
    </div>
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
      <h4 className="text-sm font-semibold tracking-tight">Select a character or Create new</h4>
      <Accordion type="single" collapsible className="w-full">
        {Object.entries(casting).map((entry) => {
          // Groups come from the cast file names (`Core_Heroic_Extras`): drop path/extension and
          // show them as words, never the raw data path.
          const [rawKey, chr] = entry;
          const key = rawKey.replace(/^.*\//, '').replace(/\.ya?ml$/i, '').replace(/_/g, ' ');
          return (
            <AccordionItem key={rawKey} value={rawKey} className="rounded-md border border-border bg-muted/30 px-2">
              <AccordionTrigger className="py-2 text-sm font-medium">{key}</AccordionTrigger>
              <AccordionContent>
                <div className="listing flex flex-col gap-1">
                  {Object.entries(chr).map((item, j) => (
                    <MiniCard character={item} key={j} onClick={() => fromTemplate(item[1])} />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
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
        {item.name} {item.ratings ? `(${item.ratings})` : ''}{' '}
        {item.__card ? null : <Badge variant="outline" className="text-amber-700">Incomplete</Badge>}
        <Button
          type="button"
          size="icon"
          variant="secondary"
          className="ml-1 size-6"
          onClick={onClick}
          aria-label={`Add ${item.name}`}
          title={`Add ${item.name}`}
        >
          <Plus aria-hidden="true" />
        </Button>
      </dt>
      <dd><Marked md={item.description as string} /></dd>
    </dl>
  );
}
