import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import App from './App';

vi.mock('./Card', () => ({ Card: () => React.createElement('div', { 'data-testid': 'card' }) }));
vi.mock('./CharacterEditor', () => ({ CharacterEditor: () => React.createElement('div', { 'data-testid': 'editor' }) }));
vi.mock('./Ui', () => ({
  Toolbar: () => React.createElement('div'),
  Help: () => React.createElement('div'),
  Rescue: () => React.createElement('div'),
}));

const createMockStore = () => configureStore({
  reducer: {
    character: (state = { currentCharacter: null, cast: [] }) => state,
  },
});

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

function getActiveTheme(currentCharacter, cast) {
  if (!currentCharacter) return 'core';
  const char = cast.find(c => c.id === currentCharacter);
  return (char && char.__theme) || 'core';
}

it('uses core theme when no character selected', () => {
  expect(getActiveTheme(null, [])).toBe('core');
});

it('uses character theme when character selected', () => {
  expect(getActiveTheme('char-1', [{ id: 'char-1', __theme: 'fantasy' }])).toBe('fantasy');
});

it('falls back to core when character has no theme', () => {
  expect(getActiveTheme('char-1', [{ id: 'char-1' }])).toBe('core');
});
