const mockReact = require('react');

jest.mock('./Card', () => ({ Card: () => mockReact.createElement('div', { 'data-testid': 'card' }) }));
jest.mock('./CharacterEditor', () => ({ CharacterEditor: () => mockReact.createElement('div', { 'data-testid': 'editor' }) }));
jest.mock('./Ui', () => ({
  Toolbar: () => mockReact.createElement('div'),
  Help: () => mockReact.createElement('div'),
  Rescue: () => mockReact.createElement('div'),
}));

import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import App from './App';

const createMockStore = () => createStore(() => ({
  character: { currentCharacter: null, cast: [] },
}));

it('renders without crashing', () => {
  const store = createMockStore();
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  root.render(
    React.createElement(Provider, { store },
      React.createElement(App),
    ),
  );
  root.unmount();
  document.body.removeChild(container);
});
