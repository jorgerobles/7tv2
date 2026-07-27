import { useState, useRef, useEffect, useCallback, type ElementType } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { Button, Dropdown, DropdownButton, Collapse } from 'react-bootstrap';
import { sendAsFile } from '../lib/helpers';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { characterNew, characterLoad, castClear } from '../store';
import { loadCharacter, downloadCharacters, downloadCharactersAsImages } from '../lib/export-helpers';
import { downloadCharactersAsPDF } from '../lib/pdf-helpers';
import helpContent from '../lib/help-content';
import type { Character } from '../types/character';

export function FileField({
  style,
  accept,
  onChange,
  children,
}: {
  style?: React.CSSProperties;
  accept?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>, modifiers: { ctrl: boolean; shift: boolean; meta: boolean }) => void;
  children: React.ReactNode;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const clickerRef = useRef<HTMLSpanElement>(null);

  const handleClick = useCallback((ce: MouseEvent) => {
    ce.preventDefault();
    if (!inputRef.current) return;
    const input = inputRef.current;

    if ((input as unknown as { __changeHandler?: (e: Event) => void }).__changeHandler)
      input.removeEventListener('change', (input as unknown as { __changeHandler?: (e: Event) => void }).__changeHandler!);

    input.value = "";
    const handler = (e: Event) => {
      e.preventDefault();
      onChange(e as unknown as React.ChangeEvent<HTMLInputElement>, { ctrl: ce.ctrlKey, shift: ce.shiftKey, meta: ce.metaKey });
    };
    (input as unknown as { __changeHandler: (e: Event) => void }).__changeHandler = handler;
    input.addEventListener('change', handler);
    input.click();
  }, [onChange]);

  useEffect(() => {
    const el = clickerRef.current;
    if (!el) return;
    el.addEventListener('click', handleClick);
    return () => el.removeEventListener('click', handleClick);
  }, [handleClick]);

  return (
    <span style={style}>
      <span ref={clickerRef}>{children}</span>
      <input type="file" ref={inputRef} multiple style={{ display: "none" }} accept={accept} />
    </span>
  );
}

export const Marked = ({
  md = "",
  Component = "span",
  Options = {},
  ...rest
}: {
  md?: string;
  Component?: string;
  Options?: { inline?: boolean };
  [key: string]: unknown;
}) => {
  const html = Options?.inline ? marked.parseInline(md, Options as unknown as Record<string, unknown>) : marked.parse(md, Options as unknown as Record<string, unknown>);
  const content = Options?.inline
    ? (html as string).replace(/^<p>/gi, '').replace(/<\/p>[\r\n]*$/gi, '').replace(/[\r\n]/gi, '')
    : (html as string);
  const Element = Component as unknown as ElementType;
  return <Element {...rest} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }} />;
};

export function Toolbar() {
  const dispatch = useAppDispatch();
  const cast = useAppSelector((state) => (state as unknown as Record<string, { cast: Character[] }>).character?.cast || (state as unknown as Record<string, Character[]>).cast || []);
  const [status, setStatus] = useState<string | null>(null);

  const downloadPdf = useCallback(() => {
    downloadCharactersAsPDF(cast as Character[], undefined, (s) => setStatus(s ? "(" + s + ")" : ''));
  }, [cast]);

  return (
    <div className="ui paper editorToolBar">
      <h2 className="din" style={{ textAlign: "center", marginBottom: 0 }}>7TV Studios</h2>
      <h5 className="din" style={{ textAlign: "center", marginTop: 0 }}> casting agency</h5>
      <div style={{ margin: 5 }}>
        <DropdownButton variant="primary" size="sm" title="New" id="new_model">
          <Dropdown.Item eventKey="1" onClick={() => dispatch(characterNew())}>Character</Dropdown.Item>
          <Dropdown.Item eventKey="2" onClick={() => dispatch(characterNew({ __card: 'vehicle' }))}>Vehicle</Dropdown.Item>
          <Dropdown.Item eventKey="3" onClick={() => dispatch(characterNew({ __card: 'vehicle_large' }))}>Extended Vehicle</Dropdown.Item>
          <Dropdown.Item eventKey="4" onClick={() => dispatch(characterNew({ __card: 'unit' }))}>Unit</Dropdown.Item>
          <Dropdown.Divider />
          <Dropdown.Item eventKey="5" onClick={() => dispatch(characterNew({ __card: 'gadget_small' }))}>Gadget</Dropdown.Item>
        </DropdownButton>

        <FileField
          style={{ display: "block", margin: "5px 0 5px 0" }}
          accept=".yaml"
          onChange={(e) => loadCharacter(e, (file) => dispatch(characterLoad(file as Character)))}
        >
          <Button size="sm" variant="primary" style={{ width: '100%' }}> Load .Yaml</Button>
        </FileField>

        <Button size="sm" onClick={() => downloadCharacters(cast as Character[])} variant="secondary" style={{ width: '100%' }}> Download as .Yaml</Button>
        <Button size="sm" onClick={() => downloadCharactersAsImages(cast as Character[])} variant="secondary" style={{ width: '100%' }}> Download as Single Images</Button>
        <Button size="sm" onClick={downloadPdf} variant="secondary" style={{ width: '100%' }}> Download as PDF {status}</Button>
        <Button
          size="sm"
          onClick={() => { if (window.confirm('Are you sure? This will wipe all the current cards! It is a bloody nuke!')) dispatch(castClear()); }}
          variant="danger"
          style={{ width: '100%' }}
        > Reset all</Button>
      </div>
    </div>
  );
}

export function Help() {
  const [open, setOpen] = useState(false);

  return (
    <div className="ui paper" style={{ margin: 5 }}>
      <Button size="sm" onClick={() => setOpen(!open)} variant="secondary" style={{ width: '100%' }}>Help</Button>
      <Collapse in={open}>
        <div className="help" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(marked.parse(helpContent) as string) }} />
      </Collapse>
    </div>
  );
}

function downloadSnapshot(state: Record<string, unknown>) {
  const d = new Date();
  sendAsFile("7TV-debug-" + d + ".json", JSON.stringify(state), 'application/json');
}

export function Rescue() {
  const state = useAppSelector((s) => s);

  return (
    <div className="ui paper">
      <DropdownButton variant="secondary" size="sm" title="Debug" id="debug_dropdown" drop="up">
        <Dropdown.Item eventKey="1" onClick={() => downloadSnapshot(state as Record<string, unknown>)}>Download data snapshot</Dropdown.Item>
      </DropdownButton>
    </div>
  );
}
