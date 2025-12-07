import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then((registration) => {
        console.log('ServiceWorker registration successful with scope: ', registration.scope);

        // Request persistent storage to protect the user's local data from being cleared by the OS
        if (navigator.storage && navigator.storage.persist) {
          navigator.storage.persist().then((granted) => {
            if (granted) {
              console.log("Storage will not be cleared except by explicit user action");
            } else {
              console.log("Storage may be cleared by the UA under storage pressure.");
            }
          });
        }
      })
      .catch((error) => {
        console.log('ServiceWorker registration failed: ', error);
      });
  });
}