import React from 'react';
import * as ReactDOMClient from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';

import App from './components/app/app';
import { Analytic } from './contexts/analytic';
import store from './services/store';
import { getMetrikaId, loadMetrika } from './utils/metrika';

const yandexId = getMetrikaId();

if (yandexId) {
  loadMetrika(yandexId);
}

const container = document.getElementById('root')!;
const root = ReactDOMClient.createRoot(container);

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <Analytic.Provider value={{ yandexId }}>
        <BrowserRouter basename={import.meta.env.PROD ? '/stellar-burgers' : '/'}>
          <App />
        </BrowserRouter>
      </Analytic.Provider>
    </Provider>
  </React.StrictMode>
);
