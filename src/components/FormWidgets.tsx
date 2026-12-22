import React, { useCallback, useEffect, useRef, useState } from 'react';

import { ariaDescribedByIds } from '@rjsf/utils';
import { Crop, Download, Eraser, ImageOff, Loader2, Trash2, Upload } from 'lucide-react';
import format from 'string-template';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button, type ButtonProps } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

import { blobToDataURI, insertAtCaret, parseDataUri, sendAsFile } from '../lib/helpers';
import { removeBackground } from '../lib/bg-removal';

import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { NIL, v3 as uuid3 } from 'uuid';

type WidgetProps = Record<string, unknown>;

const addNameToDataURL = (dataURL: string, name: string) => {
  return dataURL.replace(";base64", `;name=${name};base64`);
};

// Crop must not flatten transparency onto black (the canvas default), so the result keeps an
// alpha-capable format: PNG when the source has alpha, JPEG only for opaque photos.
const ALPHA_CAPABLE_OUTPUT = /\/(png|webp|gif|svg\+xml|avif)$/i;

const getCroppedImg = (src: string, pixelCrop: { x: number; y: number; width: number; height: number }, fileName: string) => {
  return new Promise<string>((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;
    const ctx = canvas.getContext('2d');
    const image = new Image();
    image.onload = function () {
      if (!ctx) { reject(new Error('no ctx')); return; }
      const parsed = parseDataUri(src);
      const sourceMime = typeof parsed.mime === 'string' ? parsed.mime : 'image/png';
      const outputMime = ALPHA_CAPABLE_OUTPUT.test(sourceMime) ? sourceMime : 'image/jpeg';
      if (outputMime === 'image/jpeg') {
        // JPEG has no alpha: fill with white so transparent pixels do not turn black.
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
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
      resolve(addNameToDataURL(canvas.toDataURL(outputMime === 'image/jpeg' ? 'image/jpeg' : 'image/png'), fileName));
    };
    image.onerror = function () {
      reject(new Error('Could not load the image for cropping'));
    };
    image.src = src;
  });
};

type TextToolWidget = { id: string; onChange: (v: string) => void };

const textToolsWidgets: Record<string, (options: string[], widget: TextToolWidget) => React.ComponentType<Record<string, unknown>>> = {
  ToolInsertText(options, widget) {
    const insert = (text: string) => {
      const node = document.getElementById(widget.id) as HTMLTextAreaElement | null;
      if (!node) return;
      insertAtCaret(node, text);
      widget.onChange(node.value);
    };
    return () => {
      return (
        <div className="flex flex-wrap gap-1" role="toolbar" aria-label="Insert text symbol">
          {options.map((text, i) => {
            return (
              <Button
                key={i}
                type="button"
                variant="secondary"
                size="sm"
                className="h-7 min-w-7 px-2"
                aria-label={`Insert ${text}`}
                title={`Insert ${text}`}
                onClick={() => insert(text)}
              >
                <span aria-hidden="true">{text}</span>
              </Button>
            );
          })}
        </div>
      );
    };
  },
};

const parseTextTools = (textTools: Record<string, string[]>, props: WidgetProps) => {
  return Object.entries(textTools).map((entry, i) => {
    const [cmp, options] = entry;
    const Fcmp = textToolsWidgets[cmp](options, props as unknown as TextToolWidget);
    return <Fcmp key={i} />;
  });
};

// No marquee exists until the user drags one: the picture shows plain, and the first drag draws
// the crop. (ReactCrop v3 needs a crop object, so the reset value is an empty 0-size marquee that
// renders nothing and lets a drag start anywhere on the image.)
const NO_CROP = { unit: '%' as const, x: 0, y: 0, width: 0, height: 0 };

const TEXTAREA_MAX_HEIGHT = 320;

export function ToolTextareaWidget(props: WidgetProps) {
  const options = (props.options as Record<string, unknown>) || {};
  const id = (props.id as string) || '';
  const value = (props.value as string | undefined) ?? '';
  const onChange = props.onChange as (v: string | undefined) => void;
  const onBlur = props.onBlur as ((id: string, value: string) => void) | undefined;
  const onFocus = props.onFocus as ((id: string, value: string) => void) | undefined;
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-grow instead of the forced `rows: 15` that used to stretch notes to a full column.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    if (el.scrollHeight > 0) {
      el.style.height = `${Math.min(el.scrollHeight, TEXTAREA_MAX_HEIGHT)}px`;
      el.style.overflowY = el.scrollHeight > TEXTAREA_MAX_HEIGHT ? 'auto' : 'hidden';
    }
  }, [value]);

  return (
    <div className="flex flex-col gap-1.5">
      {options.textTools ? parseTextTools(options.textTools as Record<string, string[]>, { ...props }) : null}
      <Textarea
        ref={textareaRef}
        id={id}
        name={(props.name as string) || id}
        value={value}
        rows={3}
        placeholder={props.placeholder as string | undefined}
        disabled={Boolean(props.disabled)}
        readOnly={Boolean(props.readonly)}
        required={Boolean(props.required)}
        aria-describedby={id ? ariaDescribedByIds(id) : undefined}
        className="max-h-80 resize-none"
        onChange={(e) => onChange(e.target.value === '' ? (options.emptyValue as string | undefined) : e.target.value)}
        onBlur={(e) => onBlur?.(id, e.target.value)}
        onFocus={(e) => onFocus?.(id, e.target.value)}
      />
    </div>
  );
}

function PictureActionButton({
  label,
  icon,
  onClick,
  disabled,
  variant,
  busy,
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  disabled: boolean;
  variant: NonNullable<ButtonProps['variant']>;
  busy?: boolean;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant={variant}
          size="icon"
          className="size-8"
          aria-label={label}
          title={label}
          aria-busy={busy || undefined}
          disabled={disabled}
          onClick={onClick}
        >
          {icon}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function PictureWidget(props: WidgetProps) {
  const id = typeof props.id === 'string' ? props.id : '';
  const [crop, setCrop] = useState<{ unit?: '%' | 'px'; aspect?: number; x?: number; y?: number; width?: number; height?: number }>({ ...NO_CROP });
  // null = no marquee has been drawn yet, so the Crop action stays disabled.
  const [selection, setSelection] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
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

  // The completed marquee is echoed into local state so the drawn frame stays on screen and its
  // pixel geometry is what Crop applies.
  const cropHandler = useCallback((c: { unit?: '%' | 'px'; aspect?: number; x?: number; y?: number; width?: number; height?: number }, pc: { x: number; y: number; width: number; height: number }, complete: boolean) => {
    if (!complete) return;
    const percent = {
      unit: '%' as const,
      x: typeof c.x === 'number' ? c.x : 0,
      y: typeof c.y === 'number' ? c.y : 0,
      width: typeof c.width === 'number' ? c.width : 0,
      height: typeof c.height === 'number' ? c.height : 0,
    };
    setCrop(percent);
    if (pc.width > 0 && pc.height > 0) {
      setPixelCrop(pc);
      setSelection({ x: pc.x, y: pc.y, width: pc.width, height: pc.height });
    }
  }, []);

  const updateHandler = useCallback(() => {
    if (!pixelCrop || !props.value) return;
    // No confirm dialog: the widget hint already states the crop is not reversible.
    getCroppedImg(props.value as string, pixelCrop, fileName).then((src) => {
      (props.onChange as (v: string, es?: unknown) => void)(src, errorSchema);
      // Clear the marquee: the cropped picture shows plain until the user draws a new one.
      setCrop({ ...NO_CROP });
      setPixelCrop(null);
      setSelection(null);
    });
  }, [pixelCrop, fileName, errorSchema, props.value, props.onChange]);

  const bkgRemovalHandler = useCallback(async () => {
    if (!props.value) return;
    setProgress(true);
    try {
      const blob = await removeBackground(props.value as string);
      const src = await blobToDataURI(blob);
      if (typeof src === 'string') (props.onChange as (v: string, es?: unknown) => void)(src, errorSchema);
    } catch (error) {
      console.error('Background removal failed', error);
      (props.onChange as (v: null, es?: unknown) => void)(null, errorSchema);
    } finally {
      setProgress(false);
    }
  }, [props.value, props.onChange, errorSchema]);

  const removeHandler = useCallback(() => {
    (props.onChange as (v: undefined) => void)(undefined);
  }, [props.onChange]);

  const hasImage = typeof props.value === 'string' && props.value.length > 0;
  // Crop only applies to a marquee the user actually drew; until then the control explains how.
  const canCrop = hasImage && selection !== null && pixelCrop !== null;
  const { name: parsedName, data, mime } = parseDataUri(props.value as string);
  const currentFileName = typeof parsedName === 'string' ? parsedName : 'image';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  // Keep the shown file name in sync with the stored data URI (upload, crop, background removal).
  useEffect(() => {
    if (typeof parsedName === 'string' && parsedName) setFileName(parsedName);
  }, [parsedName]);

  // Drag & drop / click-to-select: pick the file straight from the drop area instead of
  // having to reach a theme file input. Files are stored with their name in the data URI
  // (`;name=<file>;base64`) so the widget can show what is loaded.
  const readDroppedFile = useCallback((file: File | undefined | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorSchema([`Unsupported file type: ${file.type || 'unknown'}`]);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      if (result) {
        setFileName(file.name);
        uploadHandler(addNameToDataURL(result, file.name), undefined);
      }
    };
    reader.onerror = () => setErrorSchema(['Could not read the dropped image']);
    reader.readAsDataURL(file);
  }, [uploadHandler]);

  const openFileDialog = useCallback(() => {
    const input = fileInputRef.current
      || (document.querySelector(`input[type="file"][id="${id}"]`) as HTMLInputElement | null);
    input?.click();
  }, [id]);

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (props.disabled || props.readonly) return;
    readDroppedFile(event.dataTransfer?.files?.[0]);
  }, [readDroppedFile, props.disabled, props.readonly]);

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (props.disabled || props.readonly) return;
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
    setDragging(true);
  }, [props.disabled, props.readonly]);

  const handleClick = useCallback(() => {
    if (props.disabled || props.readonly) return;
    if (!hasImage) openFileDialog();
  }, [hasImage, openFileDialog, props.disabled, props.readonly]);

  const baseName = hasImage ? currentFileName : '';
  const fileNameLabel = baseName
    ? `${decodeURIComponent(baseName)}${mime ? ` · ${String(mime).replace(/^image\//, '').toUpperCase()}` : ''}`
    : 'No file selected';

  const uploadButton = (variant: NonNullable<ButtonProps['variant']>) => (
    <Button
      type="button"
      variant={variant}
      size={hasImage ? 'icon' : 'sm'}
      className={hasImage ? 'size-8' : undefined}
      aria-label="Upload image"
      title="Upload image"
      disabled={Boolean(props.disabled || props.readonly)}
      onClick={openFileDialog}
    >
      <Upload aria-hidden="true" />
      {!hasImage && <span>Upload image</span>}
    </Button>
  );

  return (
    <div className="pictureWidget flex flex-col gap-2">
      <div
        role={hasImage ? undefined : 'button'}
        tabIndex={hasImage || props.disabled || props.readonly ? undefined : 0}
        aria-label={hasImage ? undefined : 'Drop an image or select a file'}
        onClick={handleClick}
        onKeyDown={(event) => {
          if (!hasImage && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            handleClick();
          }
        }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={() => setDragging(false)}
        className={cn(
          'flex max-w-full items-center justify-center overflow-hidden rounded-md border border-border bg-muted/30 [&_img]:h-auto [&_img]:max-w-full [&_img]:object-contain',
          !hasImage && 'cursor-pointer border-dashed hover:border-primary hover:bg-muted/60',
          dragging && 'border-primary ring-2 ring-ring/50',
          !hasImage && 'max-w-[18rem]',
        )}
      >
        {hasImage ? (
          <ReactCrop
            src={props.value as string}
            crop={crop}
            onChange={(c: { unit?: "%" | "px"; aspect?: number; x?: number; y?: number; width?: number; height?: number }) => {
              // Dragging starts a new marquee: the old selection is no longer valid until it completes.
              if ((c.width ?? 0) !== (crop.width ?? 0) || (c.height ?? 0) !== (crop.height ?? 0)) {
                setSelection(null);
              }
              setCrop(c);
            }}
            onComplete={(c: { unit?: "%" | "px"; aspect?: number; x?: number; y?: number; width?: number; height?: number }, pc: { x: number; y: number; width: number; height: number }) => cropHandler(c, pc, true)}
          />
        ) : (
          <div className="flex h-24 flex-col items-center justify-center gap-2 px-3 text-xs text-muted-foreground">
            <ImageOff aria-hidden="true" className="size-4" />
            <span>{dragging ? 'Drop the image here' : 'Drop an image, or click to select'}</span>
          </div>
        )}
      </div>
      {hasImage && (
        <small className="text-xs text-muted-foreground">
          {canCrop ? 'Click Apply crop to keep the marquee (no way back)' : 'Drag on the picture to draw a crop marquee'}
        </small>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          readDroppedFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      <TooltipProvider delayDuration={300}>
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Picture actions">
          <Tooltip>
            <TooltipTrigger asChild>{uploadButton('outline')}</TooltipTrigger>
            <TooltipContent>Upload image</TooltipContent>
          </Tooltip>
          <PictureActionButton
            label={canCrop ? 'Apply crop' : 'Draw a crop marquee first'}
            variant="destructive"
            icon={<Crop aria-hidden="true" />}
            disabled={!canCrop}
            onClick={updateHandler}
          />
          <PictureActionButton
            label="Download"
            variant="outline"
            icon={<Download aria-hidden="true" />}
            disabled={!hasImage}
            onClick={() => { sendAsFile(decodeURIComponent(currentFileName), data as BlobPart, mime as string); }}
          />
          <PictureActionButton
            label="Remove background"
            variant="secondary"
            busy={progress}
            icon={progress ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Eraser aria-hidden="true" />}
            disabled={progress || !hasImage}
            onClick={bkgRemovalHandler}
          />
          <PictureActionButton
            label="Remove"
            variant="outline"
            icon={<Trash2 aria-hidden="true" />}
            disabled={!hasImage}
            onClick={removeHandler}
          />
        </div>
      </TooltipProvider>
      <p
        className={cn('truncate text-xs', hasImage ? 'text-foreground' : 'text-muted-foreground')}
        data-testid="picture-file-name"
        title={hasImage ? decodeURIComponent(currentFileName) : undefined}
      >
        {fileNameLabel}
      </p>
    </div>
  );
}

type IconCheckboxValue = { name?: string; category?: string; chr?: string };

export function IconCheckboxes(props: WidgetProps) {
  const options = (props.options || {}) as { enumOptions?: { value: IconCheckboxValue }[] };
  const [categories] = useState<string[]>(() => [
    ...new Set((options.enumOptions || []).map((i) => i.value.category).filter((c): c is string => typeof c === 'string')),
  ]);
  const [items] = useState(() => (options.enumOptions || []).reduce<Record<string, IconCheckboxValue>>((c, i) => {
    Object.assign(c, { [uuid3(JSON.stringify(i.value), NIL)]: i.value });
    return c;
  }, {}));

  const selected = (values: (IconCheckboxValue | undefined)[]) => {
    return values.filter((i): i is IconCheckboxValue => i !== undefined)
      .map((i) => uuid3(JSON.stringify(i), NIL));
  };

  const entriesByCategory = (label: string) => {
    return Object.entries(items).filter((i) => i[1].category === label);
  };

  const changeHandler = (values: string[]) => {
    (props.onChange as (v: IconCheckboxValue[]) => void)(
      values.map((value) => items[value])
    );
  };

  const selectedValues = selected(Array.isArray(props.value) ? props.value as (IconCheckboxValue | undefined)[] : []);

  return (
    <div className="iconCheckboxes flex flex-col gap-2">
      {categories.map((label) => {
        return (
          <div key={label} role="group" aria-label={label} className="flex flex-col gap-1">
            <strong className="text-xs font-medium text-muted-foreground capitalize">{label}</strong>
            <ToggleGroup
              type="multiple"
              variant="outline"
              size="sm"
              aria-label={label}
              className="flex-wrap justify-start gap-1"
              value={selectedValues}
              onValueChange={changeHandler}
            >
              {entriesByCategory(label).map((subEntry) => {
                const [hash, item] = subEntry;
                return (
                  <ToggleGroupItem
                    key={hash}
                    value={hash}
                    aria-label={item.name}
                    title={item.name}
                    className="size-8 p-0"
                  >
                    <i className={`font-7tv2-${item.category}`} aria-hidden="true">{item.chr}</i>
                  </ToggleGroupItem>
                );
              })}
            </ToggleGroup>
          </div>
        );
      })}
    </div>
  );
}

export function ToolArrayField(children: React.ReactElement[]) {
  // RJSF v6: embedding <registry.fields.ArrayField {...props}/> directly inside a custom
  // field does not render items (the ArrayField's internal KeyedFormData sync breaks when
  // nested). Render via SchemaField with `ui:field` stripped so the default ArrayField runs
  // at the right level.
  //
  // The preset pickers travel through `uiSchema['ui:options'].presetSelects` so
  // ArrayFieldTemplate can render them right under the section description, next to Add Item —
  // rendering them after the array left them detached below the item list.
  return (props: WidgetProps) => {
    const SchemaField = (props as any).registry.fields.SchemaField as React.ComponentType<Record<string, unknown>>;
    const innerUiSchema = { ...(props as any).uiSchema } as Record<string, unknown>;
    delete innerUiSchema['ui:field'];
    const innerOptions = (innerUiSchema['ui:options'] as Record<string, unknown> | undefined) ?? {};
    const presetSelects = children.map((c) => c);
    return (
      <SchemaField
        {...(props as any)}
        uiSchema={{
          ...innerUiSchema,
          'ui:options': { ...innerOptions, presetSelects, presetWidget: { widget: props } },
        }}
      />
    );
  };
}

export const CollapseObjectField = function (props: {
  uiSchema?: Record<string, unknown>;
  formData?: Record<string, unknown>;
  [key: string]: unknown;
}) {
  // Header = the trait itself: `{name} ({cost})` from `ui:options.template`. An unnamed trait shows
  // only its cost (no `1` badge next to nothing), never an extra chrome bar.
  const options = ((props.uiSchema || {})['ui:options'] as Record<string, unknown> | undefined) ?? {};
  const summary = format((options.template as string) || '', props.formData || {}).trim();
  const cost = props.formData?.cost;
  const hasName = typeof props.formData?.name === 'string' && props.formData.name.trim().length > 0;
  const header = hasName
    ? summary
    : cost === undefined || cost === null || cost === ''
      ? 'Unnamed'
      : `Unnamed (${String(cost)})`;
  const ObjectField = (props as any).registry.fields.ObjectField as React.ComponentType<Record<string, unknown>>;
  return (
    <Accordion type="single" collapsible defaultValue="object" className="w-full">
      <AccordionItem value="object" className="rounded-md border border-dashed border-border bg-muted/20 px-3">
        <AccordionTrigger className="min-h-9 py-2.5 pr-24 text-sm font-medium" data-testid="trait-summary">
          <span className="truncate">{header}</span>
        </AccordionTrigger>
        <AccordionContent className="pb-3">
          <ObjectField {...(props as any)} />
        </AccordionContent>
      </AccordionItem>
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
  const options = props.schema?.enum || [];
  const id = props.idSchema?.$id;
  const title = (props.uiSchema?.['ui:title'] || props.schema?.title) as string | undefined;
  const DescriptionFieldTemplate = (props as any).registry.templates.DescriptionFieldTemplate as React.ComponentType<Record<string, unknown>>;

  // Radix Select only accepts string values: serialize the object option and parse it
  // back so the form value stays the object, never a stringified key.
  const serialized = props.formData === undefined ? undefined : JSON.stringify(props.formData);

  const handleValueChange = useCallback((next: string) => {
    props.onChange(JSON.parse(next) as Record<string, unknown>);
  }, [props.onChange]);

  return (
    <div className="flex flex-col gap-1">
      {title && (
        <Label htmlFor={id} id={`${id}__title`}>
          {title}
        </Label>
      )}
      {props.description && (
        <DescriptionFieldTemplate
          {...{
            id: `${id}__description`,
            description: (props.schema?.description || '') as string,
            registry: (props as any).registry,
          } as any}
        />
      )}
      <Select value={serialized} onValueChange={handleValueChange}>
        <SelectTrigger id={id} className="w-full" aria-label={title}>
          <SelectValue placeholder="Select an option" />
        </SelectTrigger>
        <SelectContent>
          {options.map((option, i) => {
            return <SelectItem key={i} value={JSON.stringify(option)}>{Object.keys(option)[0]}</SelectItem>;
          })}
        </SelectContent>
      </Select>
    </div>
  );
}
