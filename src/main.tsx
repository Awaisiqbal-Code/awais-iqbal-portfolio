import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import '@fontsource/playfair-display/600.css';
import '@fontsource-variable/inter/index.css';
import '@fontsource/jetbrains-mono/400.css';
import './styles/global.css';
import App from './App';

const hash = import.meta.env.VITE_ROUTER === 'hash';
const Router = hash ? HashRouter : BrowserRouter;
const tree = (
  <StrictMode>
    <Router>
      <App />
    </Router>
  </StrictMode>
);
const root = document.getElementById('root')!;
if (!hash && root.firstElementChild) hydrateRoot(root, tree);
else createRoot(root).render(tree);
