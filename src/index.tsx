import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './store';
import App from './components/App';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './assets/index.css';
import './assets/icons/css/7tv2-core.css';
import './assets/icons/css/7tv2-fantasy.css';
import './assets/icons/css/7tv2-eighties.css';

import Locale from './lib/simple-locale';
import gbEn from './i18n/gb_EN.json';

export const LOCALSTORAGE_KEY = 'Studios7TV';
export const locale = new Locale({ gb_EN: 'gb_EN' });

locale.load('gb_EN', gbEn);
locale.set('gb_EN');

export const T = (str = '', params: Record<string, string> = {}): string => {
  return locale.get(str, params);
};

export const zip = (arr: [string, unknown][]): Record<string, unknown> => {
  return arr.reduce<Record<string, unknown>>((obj, [k, v]) => ({ ...obj, [k]: v }), {});
};

const container = document.getElementById('root') as HTMLElement;
const root = createRoot(container);

root.render(
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <App />
    </PersistGate>
  </Provider>
);
