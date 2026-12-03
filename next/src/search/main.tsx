import '@fontsource-variable/golos-text';
import '@fontsource-variable/jetbrains-mono';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../app/styles.css';
import { SearchOptions } from './SearchOptions';

const variant = Number(new URLSearchParams(window.location.search).get('variant') ?? '1');
const root = document.getElementById('root');
if (!root) throw new Error('Root not found');

createRoot(root).render(
  <StrictMode>
    <SearchOptions variant={variant} />
  </StrictMode>,
);
