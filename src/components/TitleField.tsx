import type { ReactNode } from 'react';
import { getUiOptions } from '@rjsf/utils';
import { SectionHeading } from './SectionHeading';

// Editor heading scale. The shadcn theme renders every field title as a borderless `<h5>` at 20px
// with a separator, so nested sections (Statistics, Star Quality, Weapons…) shout as loudly as the
// outer sections. This template gives the editor a real hierarchy:
//   section (editor root, rendered by EditorSections) > subsection (nested object/array title) > label.
// Plain elements with an ARIA heading role are used instead of `<h4>`/`<h5>`: the still-loaded
// Bootstrap stylesheet sizes those tags (h4 ≈ 24px), overriding the utility classes and flattening
// the hierarchy again.

interface TitleFieldProps {
  id?: string;
  title?: ReactNode;
  uiSchema?: Record<string, unknown>;
  required?: boolean;
  schema?: Record<string, unknown>;
  registry?: Record<string, unknown>;
  optionalDataControl?: ReactNode;
  [key: string]: unknown;
}

export function TitleField({ id, title, uiSchema, optionalDataControl }: TitleFieldProps) {
  const uiOptions = getUiOptions(uiSchema || {}) as Record<string, unknown>;
  const isGroup = uiOptions.heading === 'group';
  // Array-item objects are titled by RJSF with the field name + index ("star_quality-0"). The item
  // header already shows that kind ("Star Quality 1"), so the nested title is dropped instead of
  // leaking the raw key into the form.
  if (typeof title === 'string' && /(^|[-_/])\d+$/.test(title)) return null;

  return (
    <SectionHeading id={id} as={isGroup ? 'group' : 'subsection'}>
      <span className="flex-grow">{title}</span>
      {optionalDataControl ? <span className="flex shrink-0">{optionalDataControl}</span> : null}
    </SectionHeading>
  );
}

export default TitleField;
