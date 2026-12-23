import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/app.css';
import { INSTALLED } from './lib/installed';

// Lets the stylesheet tell the installed app apart from the website.
if (INSTALLED) document.documentElement.classList.add('is-app');

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('#root element missing');

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);