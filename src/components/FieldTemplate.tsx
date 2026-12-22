import type { ReactNode } from 'react';
import { Info } from 'lucide-react';
import { getTemplate, getUiOptions } from '@rjsf/utils';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

// Editor field shell: the shadcn theme's FieldTemplate prints the schema description as a block of
// small text under every control, which makes the form long and noisy. Here the description moves
// into an info icon next to the label, revealed on hover/focus (and exposed to screen readers via
// `aria-describedby`). Field error/help rendering and `WrapIfAdditionalTemplate` stay as the theme
// provides them.

interface FieldTemplateProps {
  id?: string;
  label?: ReactNode;
  children?: ReactNode;
  errors?: ReactNode;
  help?: ReactNode;
  description?: ReactNode;
  rawDescription?: string;
  displayLabel?: boolean;
  hidden?: boolean;
  required?: boolean;
  rawErrors?: string[];
  classNames?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  readonly?: boolean;
  schema?: Record<string, unknown>;
  uiSchema?: Record<string, unknown>;
  registry: Record<string, unknown>;
  [key: string]: unknown;
}

export function FieldTemplate(props: FieldTemplateProps) {
  const {
    id,
    label,
    children,
    errors,
    help,
    description,
    rawDescription,
    displayLabel,
    hidden,
    required,
    rawErrors = [],
    classNames,
    style,
    disabled,
    onKeyRename,
    onKeyRenameBlur,
    onRemoveProperty,
    readonly,
    schema,
    uiSchema,
    registry,
  } = props;

  const uiOptions = getUiOptions(uiSchema || {});
  // The theme's template, kept as-is: it owns the additional-property shell (key rename/remove).
  const WrapIfAdditionalTemplate = getTemplate('WrapIfAdditionalTemplate', registry as never, uiOptions) as unknown as React.ComponentType<Record<string, unknown>>;

  if (hidden) return <div className="hidden">{children}</div>;

  const isCheckbox = uiOptions.widget === 'checkbox';
  const hasErrors = rawErrors.length > 0;
  const showLabel = Boolean(displayLabel) && !isCheckbox;
  const descriptionId = id ? `${id}__info` : undefined;
  const hasDescription = Boolean(rawDescription);

  return (
    <WrapIfAdditionalTemplate
      classNames={classNames}
      style={style}
      disabled={disabled}
      id={id}
      label={label}
      displayLabel={displayLabel}
      onKeyRename={onKeyRename}
      onKeyRenameBlur={onKeyRenameBlur}
      onRemoveProperty={onRemoveProperty}
      rawDescription={rawDescription}
      readonly={readonly}
      required={required}
      schema={schema}
      uiSchema={uiSchema}
      registry={registry}
    >
      <div className="flex flex-col gap-2">
        {showLabel && (
          <div className="flex items-center gap-1">
            <label
              className={cn(
                'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                { 'text-destructive': hasErrors },
              )}
              htmlFor={id}
            >
              {label}
              {required ? '*' : null}
            </label>
            {hasDescription && (
              <TooltipProvider delayDuration={150}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      tabIndex={0}
                      aria-label="Field description"
                      aria-describedby={descriptionId}
                      data-testid="field-description-toggle"
                      className="inline-flex shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
                    >
                      <Info aria-hidden="true" className="size-3.5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent id={descriptionId} className="max-w-64 leading-snug">
                    {description ?? rawDescription}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        )}
        {children}
        {errors}
        {help}
      </div>
    </WrapIfAdditionalTemplate>
  );
}

export default FieldTemplate;
