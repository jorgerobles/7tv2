import type { ComponentType, ReactElement } from 'react';
import Col from 'react-bootstrap/Col';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import { buttonId, getTemplate, getUiOptions } from '@rjsf/utils';

type P = Record<string, unknown>;

// Overrides @rjsf/react-bootstrap's default ArrayFieldTemplate, which crams the Add button into
// a 1/12-width right column (Col xs={3} md={2} lg={1}) with py-4 padding — cramped, misaligned
// and cropped on desktop. Render the Add button full-width below the items instead.
export function ArrayFieldTemplate(props: P) {
  const {
    canAdd,
    disabled,
    fieldPathId,
    uiSchema,
    items,
    onAddClick,
    readonly,
    registry,
    required,
    schema,
    title,
  } = props as {
    canAdd?: boolean;
    disabled?: boolean;
    fieldPathId: Parameters<typeof buttonId>[0];
    uiSchema: P;
    items: ReactElement[];
    onAddClick: (e?: unknown) => void;
    readonly?: boolean;
    registry: P;
    required?: boolean;
    schema: P;
    title?: string;
  };

  const uiOptions = getUiOptions(uiSchema as never);
  const TitleTemplate = getTemplate('ArrayFieldTitleTemplate', registry as never, uiOptions) as ComponentType<P>;
  const DescriptionTemplate = getTemplate('ArrayFieldDescriptionTemplate', registry as never, uiOptions) as ComponentType<P>;
  const AddButton = (registry.templates as { ButtonTemplates: { AddButton: ComponentType<P> } }).ButtonTemplates.AddButton;

  return (
    <div>
      <Row className="p-0 m-0">
        <Col className="p-0 m-0">
          <TitleTemplate
            fieldPathId={fieldPathId}
            title={uiOptions.title || title}
            schema={schema}
            uiSchema={uiSchema}
            required={required}
            registry={registry}
          />
          <DescriptionTemplate
            fieldPathId={fieldPathId}
            description={uiOptions.description || schema.description}
            schema={schema}
            uiSchema={uiSchema}
            registry={registry}
          />
          <Container fluid className="p-0 m-0">
            {items}
            {canAdd && (
              <div className="rjsf-array-item-add mt-2 mb-3">
                <AddButton
                  id={buttonId(fieldPathId, 'add')}
                  className="rjsf-array-item-add"
                  onClick={onAddClick}
                  disabled={disabled || readonly}
                  uiSchema={uiSchema}
                  registry={registry}
                />
              </div>
            )}
          </Container>
        </Col>
      </Row>
    </div>
  );
}

export default ArrayFieldTemplate;
