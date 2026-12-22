import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

// Decision 6 (fase-7 design): editor fields are grouped into sections by field name, following the
// card's `ui:order`. No new uiSchema keys are required; unknown/custom fields land in the fallback
// section. Sections are collapsible, the first one is open by default, and validation errors are
// listed with links that open the offending section and focus its field.

export interface EditorSectionDef {
  id: string;
  title: string;
}

export const EDITOR_SECTIONS: readonly EditorSectionDef[] = [
  { id: 'basic', title: 'Basic info' },
  { id: 'attributes', title: 'Attributes' },
  { id: 'weapons', title: 'Weapons' },
  { id: 'traits', title: 'Traits' },
  { id: 'details', title: 'Details & custom' },
  { id: 'notes', title: 'Notes' },
];

/** Bucket for fields the name mapping does not know about. */
export const FALLBACK_SECTION = 'details';

const SECTION_FIELDS: Record<string, readonly string[]> = {
  basic: ['name', 'profile', 'role', 'type', 'photo', 'cost', 'play', '__card'],
  attributes: ['stats', 'health', 'ratings'],
  // Weapons get their own section between attributes and traits: the block is tall enough to
  // deserve top-level placement instead of sitting inside Traits.
  weapons: ['weapons', 'weapon'],
  traits: ['star_quality', 'special_effects', 'mods', 'models'],
  // Notes (long free text) close the form in their own section.
  details: ['description', 'genres', 'genres.custom', '__custom', '__custom.genres', '__theme', '__custom.tint'],
  notes: ['notes'],
};

const FIELD_SECTIONS: Record<string, string> = Object.fromEntries(
  Object.entries(SECTION_FIELDS).flatMap(([sectionId, names]) => names.map((name) => [name, sectionId] as const)),
);

export function sectionForField(name: string): string {
  return FIELD_SECTIONS[name] ?? FALLBACK_SECTION;
}

export interface EditorSectionField {
  name: string;
  content: ReactNode;
  hidden?: boolean;
  /** Grid cell classes supplied by the layout template (col-span utilities). */
  className?: string;
}

export interface GroupedSection<T extends { name: string }> {
  section: EditorSectionDef;
  fields: T[];
}

/** Groups fields into the canonical sections, keeping the incoming (ui:order) sequence inside each. */
export function groupFieldsBySections<T extends { name: string }>(fields: T[]): GroupedSection<T>[] {
  const buckets = new Map<string, T[]>(EDITOR_SECTIONS.map((section) => [section.id, []]));
  for (const field of fields) {
    buckets.get(sectionForField(field.name))!.push(field);
  }
  return EDITOR_SECTIONS.map((section) => ({ section, fields: buckets.get(section.id) ?? [] })).filter(
    (group) => group.fields.length > 0,
  );
}

export function humanizeFieldName(name: string): string {
  const cleaned = name.replace(/^_+/, '').replace(/_/g, ' ').trim();
  return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : name;
}

export interface FieldError {
  field: string;
  message: string;
}

function firstErrorMessage(node: unknown): string | undefined {
  if (!node || typeof node !== 'object') return undefined;
  const record = node as Record<string, unknown>;
  if (Array.isArray(record.__errors) && typeof record.__errors[0] === 'string' && record.__errors[0]) {
    return record.__errors[0];
  }
  for (const [key, value] of Object.entries(record)) {
    if (key === '__errors') continue;
    const nested = firstErrorMessage(value);
    if (nested) return nested;
  }
  return undefined;
}

/** Collects one navigable error per field from an RJSF errorSchema (nested object errors included). */
export function collectFieldErrors(errorSchema: unknown, fields: Array<{ name: string }>): FieldError[] {
  if (!errorSchema || typeof errorSchema !== 'object') return [];
  const schema = errorSchema as Record<string, unknown>;
  const errors: FieldError[] = [];
  for (const field of fields) {
    const message = firstErrorMessage(schema[field.name]);
    if (message) errors.push({ field: field.name, message });
  }
  return errors;
}

/** Root-level schema errors (e.g. additionalProperties) have no field to focus. */
export function collectRootErrors(errorSchema: unknown): string[] {
  if (!errorSchema || typeof errorSchema !== 'object') return [];
  const own = (errorSchema as Record<string, unknown>).__errors;
  return Array.isArray(own) ? own.filter((message): message is string => typeof message === 'string' && message.length > 0) : [];
}

export interface EditorSectionsProps {
  fields: EditorSectionField[];
  /** RJSF root errorSchema; used to build the navigable error list. */
  errorSchema?: unknown;
  /** RJSF root idPrefix (`fieldPathId.$id`), used to resolve field element ids. */
  rootId?: string;
  /** Overrides which section starts open (defaults to the first non-empty section). */
  defaultOpenSection?: string;
}

export function EditorSections({ fields, errorSchema, rootId = 'root', defaultOpenSection }: EditorSectionsProps) {
  const groups = groupFieldsBySections(fields);
  const firstSectionId = defaultOpenSection ?? groups[0]?.section.id;
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() =>
    firstSectionId ? { [firstSectionId]: true } : {},
  );
  const [pendingFocus, setPendingFocus] = useState<string | null>(null);
  const errors = collectFieldErrors(errorSchema, fields);
  const rootErrors = collectRootErrors(errorSchema);

  const setSectionOpen = useCallback((id: string, open: boolean) => {
    setOpenSections((prev) => ({ ...prev, [id]: open }));
  }, []);

  const navigateToField = useCallback((name: string) => {
    setOpenSections((prev) => ({ ...prev, [sectionForField(name)]: true }));
    setPendingFocus(name);
  }, []);

  useEffect(() => {
    if (!pendingFocus) return;
    const byId = document.getElementById(`${rootId}_${pendingFocus}`);
    const cell = byId ? null : document.querySelector<HTMLElement>(`[data-field="${pendingFocus}"]`);
    const target = byId ?? cell?.querySelector<HTMLElement>('input, select, textarea, button, [tabindex]') ?? cell;
    if (target) {
      if (typeof target.scrollIntoView === 'function') target.scrollIntoView({ block: 'center' });
      target.focus?.();
    }
    setPendingFocus(null);
  }, [pendingFocus, rootId]);

  return (
    <div className="flex flex-col gap-2">
      {(errors.length > 0 || rootErrors.length > 0) && (
        <div
          role="alert"
          data-testid="editor-error-list"
          className="rounded-md border border-destructive/50 bg-destructive/5 p-2 text-destructive"
        >
          <p className="mb-1 text-sm font-medium">Fix these errors</p>
          {rootErrors.map((message, index) => (
            <p key={`root-error-${index}`} className="text-sm">
              {message}
            </p>
          ))}
          <ul className="flex flex-col gap-1">
            {errors.map((error) => (
              <li key={error.field}>
                <button
                  type="button"
                  data-error-field={error.field}
                  onClick={() => navigateToField(error.field)}
                  className="text-left text-sm underline underline-offset-2 hover:no-underline"
                >
                  {humanizeFieldName(error.field)}: {error.message}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {groups.map(({ section, fields: sectionFields }) => {
        const isOpen = Boolean(openSections[section.id]);
        return (
          <Collapsible
            key={section.id}
            open={isOpen}
            onOpenChange={(open) => setSectionOpen(section.id, open)}
            className="rounded-md border border-border bg-muted/40"
            data-section={section.id}
          >
            <CollapsibleTrigger
              type="button"
              data-section-trigger={section.id}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm font-semibold tracking-tight text-foreground hover:bg-accent/60"
            >
              <ChevronRight
                aria-hidden="true"
                className={cn('size-4 shrink-0 transition-transform', isOpen && 'rotate-90')}
              />
              <span>{section.title}</span>
            </CollapsibleTrigger>
            <CollapsibleContent className="rounded-b-md border-t border-border/60 bg-background/60 px-2 pt-2 pb-2">
              <div className="grid grid-flow-row-dense grid-cols-12 gap-2" data-section-grid={section.id}>
                {sectionFields.map((field) => (
                  <div key={field.name} data-field={field.name} className={field.hidden ? 'hidden' : field.className}>
                    {field.content}
                  </div>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>
        );
      })}
    </div>
  );
}

export default EditorSections;
