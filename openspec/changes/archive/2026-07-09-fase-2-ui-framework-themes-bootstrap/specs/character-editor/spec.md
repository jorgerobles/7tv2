## ADDED Requirements

### Requirement: Form is rendered by @rjsf/core v5
The character editor form SHALL use `@rjsf/core` v5 `Form` component with `@rjsf/validator-ajv8` instead of `react-jsonschema-form`.

#### Scenario: Form renders with schema
- **WHEN** CharacterEditor loads a character
- **THEN** it SHALL render a `@rjsf/core` Form with the character's card-specific schema and uiSchema
- **THEN** the form SHALL use `@rjsf/validator-ajv8` for validation

#### Scenario: Custom widgets render correctly
- **WHEN** `ToolTextareaWidget`, `PictureWidget`, or `IconCheckboxes` are registered
- **THEN** they SHALL render inside the @rjsf Form using the `widgets` prop

#### Scenario: Custom fields render correctly
- **WHEN** `CollapseObjectField`, `SfxArrayField`, `SQArrayField`, `ModArrayField`, or `ObjectSelectField` are registered
- **THEN** they SHALL render inside the @rjsf Form using the `fields` prop

### Requirement: @rjsf onChange propagates to parent
The @rjsf Form SHALL call `onChange` prop when form data changes.

#### Scenario: onChange fires on edit
- **WHEN** the user modifies a form field
- **THEN** the Form SHALL call `this.handleChange` with the updated form data
- **THEN** the parent `updateCharacter` callback SHALL dispatch `characterUpdate`
