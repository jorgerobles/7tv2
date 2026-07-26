import type { ReactNode } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import { Templates } from '@rjsf/react-bootstrap';
import {
  buttonId,
  canExpand,
  descriptionId,
  getTemplate,
  getUiOptions,
  titleId,
} from '@rjsf/utils';

// The theme's stock ObjectFieldTemplate — used when no `grid` option is declared.
// We MUST delegate to it (rather than re-implement object rendering) for objects that
// don't opt into grid layout, e.g. array-item objects whose `fieldPathId` shape and
// rendering the theme handles correctly. Re-wrapping every object broke array items
// in v6 ("path is not iterable") — see fase-6 design notes.
const DefaultObjectFieldTemplate = Templates.ObjectFieldTemplate as unknown as React.ComponentType<Record<string, unknown>>;

interface GridObjectFieldTemplateProps {
  title?: string;
  description?: string;
  properties: Array<{ name: string; content: ReactNode; hidden?: boolean }>;
  required?: boolean;
  uiSchema?: Record<string, unknown>;
  fieldPathId?: unknown;
  schema?: any;
  formData?: Record<string, unknown>;
  optionalDataControl?: ReactNode;
  onAddProperty?: () => void;
  disabled?: boolean;
  readonly?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  registry: any;
  [key: string]: unknown;
}

export function GridObjectFieldTemplate(props: GridObjectFieldTemplateProps) {
  const uiOptions = getUiOptions(props.uiSchema) as { grid?: Record<string, number> };
  const grid = uiOptions.grid;

  // No grid declared → defer to the theme default (correct for array-item + nested objects).
  if (!grid || Object.keys(grid).length === 0) {
    return <DefaultObjectFieldTemplate {...(props as any)} />;
  }

  const {
    title,
    description,
    properties,
    required,
    uiSchema,
    fieldPathId,
    schema,
    formData,
    optionalDataControl,
    onAddProperty,
    disabled,
    readonly,
    registry,
  } = props;

  const TitleFieldTemplate = getTemplate('TitleFieldTemplate', registry, uiOptions);
  const DescriptionFieldTemplate = getTemplate('DescriptionFieldTemplate', registry, uiOptions);
  const showOptionalDataControlInTitle = !readonly && !disabled;
  const AddButton = registry.templates.ButtonTemplates.AddButton as React.ComponentType<Record<string, unknown>>;

  return (
    <>
      {title && (
        <TitleFieldTemplate
          id={titleId(fieldPathId as never)}
          title={title}
          required={required}
          schema={schema}
          uiSchema={uiSchema}
          registry={registry}
          optionalDataControl={showOptionalDataControlInTitle ? optionalDataControl : undefined}
        />
      )}
      {description && (
        <DescriptionFieldTemplate
          id={descriptionId(fieldPathId as never)}
          description={description}
          schema={schema}
          uiSchema={uiSchema}
          registry={registry}
        />
      )}
      <Container fluid className="p-0">
        {!showOptionalDataControlInTitle ? optionalDataControl : undefined}
        <Row>
          {properties.map((element) => (
            <Col key={element.name} xs={12} md={grid[element.name] || 12} className={element.hidden ? 'd-none' : 'mb-3'}>
              {element.content}
            </Col>
          ))}
        </Row>
        {canExpand(schema, uiSchema, formData) && (
          <Row>
            <Col xs={{ offset: 11, span: 1 }} className="py-0.5">
              <AddButton
                id={buttonId(fieldPathId as never, 'add')}
                onClick={onAddProperty}
                disabled={disabled || readonly}
                className="rjsf-object-property-expand"
                uiSchema={uiSchema}
                registry={registry}
              />
            </Col>
          </Row>
        )}
      </Container>
    </>
  );
}
