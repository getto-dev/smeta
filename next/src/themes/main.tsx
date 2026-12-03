import '@fontsource-variable/golos-text';
import '@fontsource-variable/jetbrains-mono';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../app/styles.css';
import { ThemeOptions } from './ThemeOptions';

const params = new URLSearchParams(window.location.search);
const pair = params.get('pair') ?? 'a';
const mode = params.get('mode') === 'dark' ? 'dark' : 'light';
const root = document.getElementById('root');
if (!root) throw new Error('Root not found');

createRoot(root).render(
  <StrictMode>
    <ThemeOptions pair={pair} mode={mode} />
  </StrictMode>,
);
