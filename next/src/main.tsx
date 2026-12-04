import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { registerServiceWorker } from './app/pwaUpdate';
import { applyTheme, resolvedTheme, themePreference, watchSystemTheme } from './app/theme';
import './app/styles.css';

applyTheme(resolvedTheme(themePreference()));
watchSystemTheme();
void registerServiceWorker().catch((error: unknown) => {
  console.warn('Service worker registration failed', error);
});

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');

async function bootstrap() {
  const isDesignPreview = import.meta.env.DEV && new URLSearchParams(window.location.search).has('design');
  const Component = isDesignPreview ? (await import('./design/DesignSystem')).DesignSystem : App;

  createRoot(rootElement as HTMLElement).render(
    <StrictMode>
      <Component />
    </StrictMode>,
  );
}

void bootstrap();
