import type { ReactNode } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import {
  buttonId,
  canExpand,
  descriptionId,
  getTemplate,
  getUiOptions,
  titleId,
} from '@rjsf/utils';

interface GridObjectFieldTemplateProps {
  title?: string;
  description?: string;
  properties: Array<{ name: string; content: ReactNode; hidden?: boolean }>;
  required?: boolean;
  uiSchema?: Record<string, unknown>;
  fieldPathId?: string;
  schema?: any;
  formData?: Record<string, unknown>;
  optionalDataControl?: ReactNode;
  onAddProperty?: () => void;
  disabled?: boolean;
  readonly?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  registry: any;
}

export function GridObjectFieldTemplate(props: GridObjectFieldTemplateProps) {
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

  const uiOptions = getUiOptions(uiSchema) as { grid?: Record<string, number> };
  const grid = uiOptions.grid || {};
  const TitleFieldTemplate = getTemplate('TitleFieldTemplate', registry, uiOptions);
  const DescriptionFieldTemplate = getTemplate('DescriptionFieldTemplate', registry, uiOptions);
  const showOptionalDataControlInTitle = !readonly && !disabled;
  const AddButton = registry.templates.ButtonTemplates.AddButton as React.ComponentType<Record<string, unknown>>;

  return (
    <>
      {title && (
        <TitleFieldTemplate
          id={titleId(fieldPathId as string)}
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
          id={descriptionId(fieldPathId as string)}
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
                id={buttonId(fieldPathId as string, 'add')}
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
