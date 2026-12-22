import { useRef, useState, useCallback, type ChangeEvent, type CSSProperties, type ReactNode } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import {
  Bug,
  Check,
  ChevronDown,
  Download,
  FileImage,
  FileText,
  FileUp,
  HelpCircle,
  Palette,
  Plus,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { SIDEBAR_THEMES, isSidebarTheme, type SidebarTheme } from '@/lib/sidebarThemes';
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
  style?: CSSProperties;
  accept?: string;
  onChange: (e: ChangeEvent<HTMLInputElement>, modifiers: { ctrl: boolean; shift: boolean; meta: boolean }) => void;
  children: ReactNode;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLSpanElement>) => {
      event.preventDefault();
      const input = inputRef.current;
      if (!input) return;
      input.value = '';
      const modifiers = { ctrl: event.ctrlKey, shift: event.shiftKey, meta: event.metaKey };
      input.onchange = (e) => onChange(e as unknown as ChangeEvent<HTMLInputElement>, modifiers);
      input.click();
    },
    [onChange],
  );

  return (
    <span style={style} onClick={handleClick} role="presentation">
      {children}
      <input type="file" ref={inputRef} multiple hidden accept={accept} />
    </span>
  );
}

export const Marked = ({
  md = '',
  Component = 'span',
  Options = {},
  ...rest
}: {
  md?: string;
  Component?: string;
  Options?: { inline?: boolean };
  [key: string]: unknown;
}) => {
  const html = Options?.inline
    ? marked.parseInline(md, Options as unknown as Record<string, unknown>)
    : marked.parse(md, Options as unknown as Record<string, unknown>);
  const content = Options?.inline
    ? (html as string).replace(/^<p>/gi, '').replace(/<\/p>[\r\n]*$/gi, '').replace(/[\r\n]/gi, '')
    : (html as string);
  const Element = Component as unknown as 'span';
  return <Element {...rest} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }} />;
};

const CARD_TYPES = [
  { key: undefined, label: 'Character' },
  { key: 'vehicle', label: 'Vehicle' },
  { key: 'vehicle_large', label: 'Extended Vehicle' },
  { key: 'unit', label: 'Unit' },
  { key: 'gadget_small', label: 'Gadget' },
] as const;

function ToolbarAction({
  icon: Icon,
  label,
  onClick,
  className,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={onClick}
      className={cn('w-full justify-start gap-2', className)}
    >
      <Icon aria-hidden="true" className="size-4" />
      {label}
    </Button>
  );
}

export function SidebarThemeMenu({
  value,
  onChange,
}: {
  value: SidebarTheme;
  onChange?: (theme: SidebarTheme) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" size="icon" variant="ghost" className="size-7" aria-label="Sidebar theme">
          <Palette aria-hidden="true" className="size-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="top" className="w-44">
        <DropdownMenuLabel>Sidebar theme</DropdownMenuLabel>
        {SIDEBAR_THEMES.map((theme) => (
          <DropdownMenuItem key={theme.id} onSelect={() => onChange?.(theme.id)}>
            <Check
              aria-hidden="true"
              className={cn('size-4', value === theme.id ? 'opacity-100' : 'opacity-0')}
            />
            {theme.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Toolbar() {
  const dispatch = useAppDispatch();
  const cast = useAppSelector(
    (state) =>
      (state as unknown as Record<string, { cast: Character[] }>).character?.cast ||
      (state as unknown as Record<string, Character[]>).cast ||
      [],
  );
  const [status, setStatus] = useState<string | null>(null);

  const downloadPdf = useCallback(() => {
    downloadCharactersAsPDF(cast as Character[], undefined, (s) => setStatus(s ? '(' + s + ')' : ''));
  }, [cast]);

  return (
    <div className="ui paper editorToolBar flex flex-col gap-1 p-2">
      <h2 className="din m-0 text-center text-3xl leading-tight">7TV Studios</h2>
      <p className="din m-0 mb-1 text-center text-sm text-muted-foreground">casting agency</p>

      <div className="flex flex-col gap-1 rounded-md border border-border bg-muted/30 p-1.5">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" size="sm" className="w-full justify-start gap-2">
              <Plus aria-hidden="true" className="size-4" />
              New
              <ChevronDown aria-hidden="true" className="ml-auto size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Cards</DropdownMenuLabel>
            {CARD_TYPES.map(({ key, label }) => (
              <DropdownMenuItem
                key={label}
                onSelect={() => dispatch(characterNew(key ? { __card: key as never } : undefined))}
              >
                {label}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled>
              <FileUp aria-hidden="true" className="size-4" />
              Load a .yaml file below
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <FileField
          style={{ display: 'block' }}
          accept=".yaml"
          onChange={(e) => loadCharacter(e, (file) => dispatch(characterLoad(file as Character)))}
        >
          <ToolbarAction icon={FileUp} label="Load YAML" onClick={() => { /* FileField opens the picker */ }} />
        </FileField>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" size="sm" variant="secondary" className="w-full justify-start gap-2">
              <Download aria-hidden="true" className="size-4" />
              Export
              <ChevronDown aria-hidden="true" className="ml-auto size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem onSelect={() => downloadCharacters(cast as Character[])}>
              <FileText aria-hidden="true" className="size-4" />
              Download as .yaml
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => downloadCharactersAsImages(cast as Character[])}>
              <FileImage aria-hidden="true" className="size-4" />
              Download as single images
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={downloadPdf}>
              <FileText aria-hidden="true" className="size-4" />
              Download as PDF {status}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="w-full justify-start gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 aria-hidden="true" className="size-4" />
              Reset all
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Clear the whole cast?</AlertDialogTitle>
              <AlertDialogDescription>
                This wipes every card in the cast. It is a bloody nuke — there is no way back.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep my cast</AlertDialogCancel>
              <AlertDialogAction onClick={() => dispatch(castClear())} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Reset all
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

export function Help() {
  const [open, setOpen] = useState(false);

  return (
    <div className="ui paper p-2">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="w-full justify-start gap-2"
            aria-expanded={open}
          >
            <HelpCircle aria-hidden="true" className="size-4" />
            Help
            <ChevronDown aria-hidden="true" className={cn('ml-auto size-4 transition-transform', open && 'rotate-180')} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div
            className="help"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(marked.parse(helpContent) as string) }}
          />
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

function downloadSnapshot(state: Record<string, unknown>) {
  const d = new Date();
  sendAsFile('7TV-debug-' + d + '.json', JSON.stringify(state), 'application/json');
}

export function Rescue() {
  const state = useAppSelector((s) => s);
  // Debug is development-only chrome (no user value in a production build).
  if (!import.meta.env.DEV) return null;

  return (
    <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-7"
              aria-label="Debug"
              onClick={() => downloadSnapshot(state as Record<string, unknown>)}
            >
              <Bug aria-hidden="true" className="size-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Download data snapshot</TooltipContent>
        </Tooltip>
      </TooltipProvider>
  );
}

