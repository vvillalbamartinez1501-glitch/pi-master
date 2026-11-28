import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/theme.css';
import './styles/brutalism.css';
import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

// Service Worker sólo en producción (en desarrollo interferiría con el HMR de Vite).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      /* sin SW la app sigue funcionando online */
    });
  });
}
