## ADDED Requirements

### Requirement: Bootstrap 5 replaces Bootstrap 3
The project SHALL use Bootstrap 5 (via npm) instead of vendored Bootstrap 3.3.7.

#### Scenario: Bootstrap CSS imports from npm
- **WHEN** the app loads
- **THEN** Bootstrap 5 CSS SHALL be imported from the `bootstrap` npm package
- **THEN** vendored Bootstrap CSS files in `src/assets/bootstrap/css/` SHALL be removed

#### Scenario: Bootstrap JS is not loaded
- **WHEN** the app loads
- **THEN** Bootstrap 5 JS SHALL NOT be imported (react-bootstrap handles interactivity)

#### Scenario: CDN jQuery is removed
- **WHEN** the app loads
- **THEN** the jQuery CDN script tag in `public/index.html` SHALL be removed

### Requirement: react-bootstrap v2 components use modern API
All components SHALL use react-bootstrap 2.x API instead of v0.33.1 legacy API.

#### Scenario: Button uses size and variant props
- **WHEN** a `<Button>` renders
- **THEN** it SHALL use `size` instead of `bsSize`
- **THEN** it SHALL use `variant` instead of `bsStyle`

#### Scenario: DropdownButton uses modern props
- **WHEN** a `<DropdownButton>` renders
- **THEN** it SHALL use `size` instead of `bsSize`
- **THEN** it SHALL use `variant` instead of `bsStyle`
- **THEN** it SHALL use `title` prop for the toggle text

#### Scenario: MenuItem is replaced by Dropdown.Item
- **WHEN** a dropdown item renders
- **THEN** it SHALL use `<Dropdown.Item>` instead of `<MenuItem>`
- **THEN** it SHALL use `onClick` on `<Dropdown.Item>` instead of `eventKey`

#### Scenario: Glyphicon is replaced by icon spans
- **WHEN** a glyphicon icon renders
- **THEN** it SHALL use a `<span>` with the appropriate 7tv2-core CSS icon class instead of `<Glyphicon>`

### Requirement: Dead dependencies are removed
Unused dependencies SHALL be removed from package.json.

#### Scenario: package.json updated
- **WHEN** npm install runs after cleanup
- **THEN** `jquery`, `raw-loader`, `chunk`, `sort-by`, `random-name`, `clean-deep`, `string-template` SHALL NOT be in dependencies
