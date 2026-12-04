import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';

export type ThemeId = 'paper' | 'dusk' | 'graphite' | 'blueprint';

export const THEME_COLORS: Record<ThemeId, string> = {
  paper: '#ffffff',
  dusk: '#0a0a0a',
  graphite: '#0a0c0f',
  blueprint: '#05141f',
};

export const SYSTEM_THEME_QUERY = '(prefers-color-scheme: dark)';

export function systemTheme(): 'paper' | 'dusk' {
  return typeof window !== 'undefined' && window.matchMedia(SYSTEM_THEME_QUERY).matches ? 'dusk' : 'paper';
}

export function applyTheme(theme: ThemeId): void {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);

  if (Capacitor.isNativePlatform()) {
    const syncBars = () => {
      if (!Capacitor.isNativePlatform()) return;
      const light = theme === 'paper';
      void SystemBars.setStyle({
        style: light ? SystemBarsStyle.Light : SystemBarsStyle.Dark,
      }).catch(() => undefined);
    };

    // На Android мост может быть ещё не готов в момент первого рендера.
    syncBars();
    window.setTimeout(syncBars, 400);
    document.addEventListener('deviceready', syncBars, { once: true });
  }
}

let stopWatching: (() => void) | null = null;

/** Следит за системной темой: светлая — «Светлая тема», тёмная — «Тёмная тема». */
export function watchSystemTheme(): () => void {
  if (stopWatching) return stopWatching;

  const media = window.matchMedia(SYSTEM_THEME_QUERY);
  const onChange = () => applyTheme(systemTheme());
  media.addEventListener('change', onChange);
  stopWatching = () => {
    media.removeEventListener('change', onChange);
    stopWatching = null;
  };
  return stopWatching;
}
