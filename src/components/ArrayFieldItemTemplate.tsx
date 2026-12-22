import { type ReactNode } from 'react';
import { ChevronDown, ChevronUp, Copy, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

// Array item chrome for the editor. The shadcn theme puts the item buttons in a right-hand column
// underneath the field, which overlaps the content and is hard to hit. Here each item gets:
//   - a header row with the "kind" name (e.g. "Star Quality 1") and the item title/summary,
//   - one compact toolbar of icon buttons (move up/down, duplicate, remove) with accessible names.
// Buttons render only when RJSF allows the action, so index 0 has no "up" and the last no "down".

interface ArrayItemButtonProps {
  className?: string;
  disabled?: boolean;
  onClick?: (event: React.MouseEvent) => void;
  title?: string;
  [key: string]: unknown;
}

export interface ArrayFieldItemTemplateProps {
  children?: ReactNode;
  buttonsProps?: {
    hasCopy?: boolean;
    hasToolbar?: boolean;
    hasMoveDown?: boolean;
    hasMoveUp?: boolean;
    hasRemove?: boolean;
    onCopyItem?: (event: React.MouseEvent) => void;
    onMoveDownItem?: (event: React.MouseEvent) => void;
    onMoveUpItem?: (event: React.MouseEvent) => void;
    onRemoveItem?: (event: React.MouseEvent) => void;
    disabled?: boolean;
    readonly?: boolean;
    index?: number;
    [key: string]: unknown;
  };
  uiSchema?: Record<string, unknown>;
  registry?: Record<string, unknown>;
  /** Kind heading injected by ArrayFieldTemplate (`Star Quality 1`, `Weapon 2`, …). */
  heading?: string;
  /** Passed through by RJSF's ArrayFieldItem; carries the injected heading. */
  parentUiSchema?: Record<string, unknown>;
  [key: string]: unknown;
}

/** Item heading: `ui:options.heading` wins, else the item's own name, else "Item N". */
export function itemHeading(uiSchema: Record<string, unknown> | undefined, children: ReactNode, index: number): string {
  const uiOptions = (uiSchema?.['ui:options'] as Record<string, unknown> | undefined) ?? {};
  const heading = uiOptions.heading ?? uiOptions.itemTitle;
  if (typeof heading === 'string' && heading) return heading.replace(/\{index\}/g, String(index + 1));
  return `Item ${index + 1}`;
}

function ItemAction({
  label,
  icon,
  onClick,
  disabled,
  tone = 'default',
}: {
  label: string;
  icon: ReactNode;
  onClick?: (event: React.MouseEvent) => void;
  disabled?: boolean;
  tone?: 'default' | 'destructive';
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className={cn(
            'size-7',
            tone === 'destructive' && 'text-destructive hover:bg-destructive/10 hover:text-destructive',
          )}
          aria-label={label}
          title={label}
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

export function ArrayFieldItemTemplate(props: ArrayFieldItemTemplateProps) {
  const { children, buttonsProps = {}, uiSchema, heading: injectedHeading, parentUiSchema } = props;
  const itemUiSchema = (uiSchema ?? (buttonsProps.uiSchema as Record<string, unknown> | undefined) ?? {}) as Record<string, unknown>;
  const {
    hasCopy,
    hasMoveDown,
    hasMoveUp,
    hasRemove,
    onCopyItem,
    onMoveDownItem,
    onMoveUpItem,
    onRemoveItem,
    disabled,
    readonly,
    index = 0,
  } = buttonsProps;
  const locked = disabled || readonly;
  // A nested `collapseObjectField` renders the item header itself (its `{name} ({cost})` summary),
  // so any chrome bar here would be a second stacked bar: the actions move next to that summary.
  const summaryOptions = (itemUiSchema['ui:options'] as Record<string, unknown> | undefined) ?? {};
  const hasOwnHeader = Boolean(summaryOptions.template);

  const parentHeading = ((parentUiSchema?.['ui:options'] as Record<string, unknown> | undefined)?.heading as string | undefined) ?? undefined;
  const heading = injectedHeading || parentHeading || itemHeading(itemUiSchema, children, index);

  const actions = (
    <div className="flex items-center gap-0.5">
      {hasMoveUp ? (
        <ItemAction label="Move up" icon={<ChevronUp aria-hidden="true" />} disabled={locked} onClick={onMoveUpItem} />
      ) : null}
      {hasMoveDown ? (
        <ItemAction label="Move down" icon={<ChevronDown aria-hidden="true" />} disabled={locked} onClick={onMoveDownItem} />
      ) : null}
      {hasCopy ? (
        <ItemAction label="Duplicate" icon={<Copy aria-hidden="true" />} disabled={locked} onClick={onCopyItem} />
      ) : null}
      {hasRemove ? (
        <ItemAction label="Remove" tone="destructive" icon={<Trash2 aria-hidden="true" />} disabled={locked} onClick={onRemoveItem} />
      ) : null}
    </div>
  );

  if (hasOwnHeader) {
    return (
      <TooltipProvider delayDuration={300}>
        {/* No outer box: the trait accordion inside draws the item frame. A dotted rule with room
            above and below separates stacked items without nesting two frames. */}
        <div
          className="relative border-b border-dashed border-border pb-2 last:border-b-0"
          data-array-item-index={index}
        >
          <div className="absolute top-1.5 right-0 z-10" data-array-item-actions="">
            {actions}
          </div>
          <div className="py-0">{children}</div>
        </div>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider delayDuration={300}>
      <div className="group/item border-b border-dashed border-border pb-2 last:border-b-0" data-array-item-index={index}>
        <div className="flex items-center gap-2 bg-muted/40 px-2 py-1">
          <span className="shrink-0 text-xs font-semibold tracking-wide text-muted-foreground uppercase" data-array-item-heading="">
            {heading}
          </span>
          <div className="ml-auto flex items-center gap-0.5">
            {hasMoveUp ? (
              <ItemAction label="Move up" icon={<ChevronUp aria-hidden="true" />} disabled={locked} onClick={onMoveUpItem} />
            ) : null}
            {hasMoveDown ? (
              <ItemAction label="Move down" icon={<ChevronDown aria-hidden="true" />} disabled={locked} onClick={onMoveDownItem} />
            ) : null}
            {hasCopy ? (
              <ItemAction label="Duplicate" icon={<Copy aria-hidden="true" />} disabled={locked} onClick={onCopyItem} />
            ) : null}
            {hasRemove ? (
              <ItemAction
                label="Remove"
                tone="destructive"
                icon={<Trash2 aria-hidden="true" />}
                disabled={locked}
                onClick={onRemoveItem}
              />
            ) : null}
          </div>
        </div>
        <div className="px-2 py-1.5">{children}</div>
      </div>
    </TooltipProvider>
  );
}

export default ArrayFieldItemTemplate;
