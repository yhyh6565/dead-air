/// <reference types="vite/client" />
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './ui/tokens.css';
import './ui/base.css';
import { initPersist } from './state/persist';
import { initFromUrl } from './state/url';
import { startDesktopBridge } from './state/desktopBridge';

const root = document.getElementById('root');
if (!root) throw new Error('missing #root');

initPersist();
initFromUrl(window.location.search);
startDesktopBridge();

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
