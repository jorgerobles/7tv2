import React, { useState, useCallback } from 'react';

import { Accordion, Button, ButtonGroup, ButtonToolbar, Form, ToggleButton, ToggleButtonGroup } from "react-bootstrap";
import { blobToDataURI, insertAtCaret, parseDataUri, sendAsFile } from '../lib/helpers';
import format from 'string-template';

import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { NIL, v3 as uuid3 } from 'uuid';

import imglyRemoveBackground from "@imgly/background-removal";

type WidgetProps = Record<string, unknown>;

const addNameToDataURL = (dataURL: string, name: string) => {
  return dataURL.replace(";base64", `;name=${name};base64`);
};

const getCroppedImg = (src: string, pixelCrop: { x: number; y: number; width: number; height: number }, fileName: string) => {
  return new Promise<string>((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;
    const ctx = canvas.getContext('2d');
    const image = new Image();
    image.onload = function () {
      if (!ctx) { reject(new Error('no ctx')); return; }
      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
      );
      resolve(addNameToDataURL(canvas.toDataURL('image/jpeg'), fileName));
    };
    image.src = src;
  });
};

const textToolsWidgets: Record<string, (options: string[], widget: { id: string; onChange: (v: string) => void }) => React.ComponentType<Record<string, unknown>>> = {
  ToolInsertText(options, widget) {
    const insert = (text: string) => {
      const node = document.getElementById(widget.id) as HTMLTextAreaElement | null;
      if (!node) return;
      insertAtCaret(node, text);
      widget.onChange(node.value);
    };
    return (props: Record<string, unknown>) => {
      return (
        <ButtonGroup size="sm">
          {options.map((text, i) => {
            return <Button variant="secondary" key={i} onClick={() => insert(text)}>{text}</Button>;
          })}
        </ButtonGroup>
      );
    };
  },
};

const parseTextTools = (textTools: Record<string, string[]>, props: WidgetProps) => {
  return Object.entries(textTools).map((entry, i) => {
    const [cmp, options] = entry;
    const Fcmp = textToolsWidgets[cmp](options, props as { id: string; onChange: (v: string) => void });
    return <Fcmp key={i} />;
  });
};

const baseurl = () => window.location.protocol + "//" + window.location.hostname + ":" + window.location.port;

export function ToolTextareaWidget(props: WidgetProps) {
  const options = props.options as Record<string, unknown> || {};
  const TextareaWidget = (props as any).registry.widgets.TextareaWidget as React.ComponentType<Record<string, unknown>>;
  return (
    <div>
      {parseTextTools(options.textTools as Record<string, string[]>, { ...props })}
      <TextareaWidget {...(props as any)} />
    </div>
  );
}

export function PictureWidget(props: WidgetProps) {
  const [crop, setCrop] = useState<{ aspect?: number }>({ aspect: 1 });
  const [pixelCrop, setPixelCrop] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [errorSchema, setErrorSchema] = useState<unknown>(undefined);
  const [progress, setProgress] = useState(false);

  const uploadHandler = useCallback((value: string, es: unknown) => {
    value = value.replace(/name=([^;]+);/gi, (_str: string, p1: string) => {
      return 'name=' + encodeURIComponent(p1) + ";";
    });
    setErrorSchema(es);
    (props.onChange as (v: string, es?: unknown) => void)(value, es);
  }, [props.onChange]);

  const cropHandler = useCallback((c: { aspect?: number }, pc: { x: number; y: number; width: number; height: number }, fn: string) => {
    setCrop(c);
    setPixelCrop(pc);
    setFileName(fn);
  }, []);

  const updateHandler = useCallback(() => {
    if (window.confirm("No Way Back!") && pixelCrop) {
      getCroppedImg(props.value as string, pixelCrop, fileName).then((src) => {
        (props.onChange as (v: string, es?: unknown) => void)(src, errorSchema);
        setCrop({ aspect: 1 });
      });
    }
  }, [pixelCrop, fileName, errorSchema, props.value, props.onChange]);

  const bkgRemovalHandler = useCallback(() => {
    if (!props.value) return;
    try {
      const config = {
        publicPath: baseurl() + '/cdn-imgly/',
        debug: true,
        proxyToWorker: true,
        progress: (key: string, current: number, total: number) => {
          console.log(`Converting ${key}: ${current} of ${total}`);
        },
      };
      setProgress(true);
      imglyRemoveBackground(props.value as string, config).then((blob: Blob) => {
        blobToDataURI(blob).then((src) => {
          if (typeof src === 'string') (props.onChange as (v: string, es?: unknown) => void)(src, errorSchema);
        });
      });
    } catch (error) {
      (props.onChange as (v: null, es?: unknown) => void)(null, errorSchema);
    } finally {
      setProgress(false);
    }
  }, [props.value, props.onChange, errorSchema]);

  const removeHandler = useCallback(() => {
    (props.onChange as (v: undefined) => void)(undefined);
  }, [props.onChange]);

  const { name: parsedName, data, mime } = parseDataUri(props.value as string);
  const currentFileName = typeof parsedName === 'string' ? parsedName : 'image';
  const fileprops = { ...props, onChange: uploadHandler };
  const FileWidget = (props as any).registry.widgets.FileWidget as React.ComponentType<Record<string, unknown>>;

  return (
    <div className="pictureWidget">
      <small>Drag to make a crop Marquee</small>
      <br />
      <ReactCrop src={props.value as string || ""} crop={crop}
        onChange={(c: { aspect?: number }, pc: { x: number; y: number; width: number; height: number }) => cropHandler(c, pc, fileName)} />
      <br />
      <Button onClick={updateHandler} size="sm" variant="danger" disabled={!!!props.value}><i className="bi bi-crop" /> Crop</Button>
      <Button onClick={() => { sendAsFile(decodeURIComponent(currentFileName), data as BlobPart, mime as string); }} size="sm" variant="secondary" disabled={!!!props.value}><i className="bi bi-download" /> Download</Button>
      <Button onClick={bkgRemovalHandler} size="sm" variant="secondary" disabled={progress || !!!props.value}><i className="bi bi-eraser-fill" /> Remove background {progress ? '' : ''}</Button>
      <Button onClick={removeHandler} size="sm" variant="danger" disabled={!!!props.value}><i className="bi bi-trash" /> Remove</Button>
      <hr />
      <FileWidget {...(fileprops as any)} />
    </div>
  );
}

export function IconCheckboxes(props: WidgetProps) {
  const options = props.options as { enumOptions?: { value: { category: string } }[] };
  const [categories] = useState(() => [...new Set((options.enumOptions || []).map((i) => i.value.category))]);
  const [items] = useState(() => (options.enumOptions || []).reduce<Record<string, { name?: string; category?: string; chr?: string }>>((c, i) => {
    Object.assign(c, { [uuid3(JSON.stringify(i.value), NIL)]: i.value });
    return c;
  }, {}));

  const selected = (values: ({ name?: string; category?: string; chr?: string } | undefined)[]) => {
    return values.filter((i): i is { name?: string; category?: string; chr?: string } => i !== undefined)
      .map((i) => uuid3(JSON.stringify(i), NIL));
  };

  const entriesByCategory = (label: string) => {
    return Object.entries(items).filter((i) => i[1].category === label);
  };

  const changeHandler = (values: string[]) => {
    (props.onChange as (v: { name?: string; category?: string; chr?: string }[]) => void)(
      values.map((value) => items[value])
    );
  };

  const renderedItems = categories.map((label, i) => {
    return (
      <div key={i}>
        <strong>{label}</strong>
        <ButtonToolbar>
          <ToggleButtonGroup type="checkbox" value={selected(props.value as ({ name?: string; category?: string; chr?: string } | undefined)[])} onChange={(e: string[]) => changeHandler(e)}>
            {entriesByCategory(label).map((subEntry) => {
              const [hash, item] = subEntry;
              return (
                <ToggleButton title={item.name} key={hash} value={hash} id={`cb-${hash}`}>
                  <i className={`font-7tv2-${item.category}`}>{item.chr}</i>
                </ToggleButton>
              );
            })}
          </ToggleButtonGroup>
        </ButtonToolbar>
      </div>
    );
  });

  return <div className="iconCheckboxes">{renderedItems}</div>;
}

export function ToolArrayField(children: React.ReactElement[]) {
  // RJSF v6: embedding <registry.fields.ArrayField {...props}/> directly inside a custom
  // field does not render items (the ArrayField's internal KeyedFormData sync breaks when
  // nested). Render via SchemaField with `ui:field` stripped so the default ArrayField runs
  // at the right level, and inject the trait-select children alongside it.
  return (props: WidgetProps) => {
    const SchemaField = (props as any).registry.fields.SchemaField as React.ComponentType<Record<string, unknown>>;
    const innerUiSchema = { ...(props as any).uiSchema } as Record<string, unknown>;
    delete innerUiSchema['ui:field'];
    return (
      <div>
        <SchemaField {...(props as any)} uiSchema={innerUiSchema} />
        {children.map((c, i) => React.cloneElement(c, { key: i, widget: props } as Record<string, unknown>))}
      </div>
    );
  };
}

export const CollapseObjectField = function (props: {
  uiSchema?: Record<string, unknown>;
  formData?: Record<string, unknown>;
  [key: string]: unknown;
}) {
  const str = format(
    (((props.uiSchema || {})['ui:options'] as Record<string, unknown> || {})['template'] as string) || "",
    props.formData || {}
  );
  const ObjectField = (props as any).registry.fields.ObjectField as React.ComponentType<Record<string, unknown>>;
  return (
    <Accordion flush defaultActiveKey="0">
      <Accordion.Item eventKey="0">
        <Accordion.Header>{str}</Accordion.Header>
        <Accordion.Body>
          <ObjectField {...(props as any)} />
        </Accordion.Body>
      </Accordion.Item>
    </Accordion>
  );
};

export function ObjectSelectField(props: {
  formData?: Record<string, unknown>;
  schema?: { enum?: Record<string, unknown>[]; title?: string; description?: string };
  uiSchema?: Record<string, unknown>;
  idSchema?: { $id: string };
  description?: string;
  formContext?: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  const [value, setValue] = useState(props.formData);
  const options = props.schema?.enum || [];
  const DescriptionFieldTemplate = (props as any).registry.templates.DescriptionFieldTemplate as React.ComponentType<Record<string, unknown>>;

  const onChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const v = JSON.parse(e.target.value) as Record<string, unknown>;
    setValue(v);
    props.onChange(v);
  }, [props.onChange]);

  const widget = (
    <Form.Select onChange={onChange} id={props.idSchema?.$id} value={JSON.stringify(value)}>
      {options.map((option, i) => {
        return <option key={i} value={JSON.stringify(option)}>{Object.keys(option)[0]}</option>;
      })}
    </Form.Select>
  );

  return (
    <div>
      {((props.uiSchema as Record<string, unknown>)?.["ui:title"] || props.schema?.title) && (
        <label id={`${props.idSchema?.$id}__title`}>
          {props.schema?.title || (props.uiSchema as Record<string, unknown>)?.["ui:title"] as string}
        </label>
      )}
      {props.description && (
        <DescriptionFieldTemplate
          {...{
            id: `${props.idSchema?.$id}__description`,
            description: (props.schema?.description || '') as string,
            registry: (props as any).registry,
          } as any}
        />
      )}
      {widget}
    </div>
  );
}
