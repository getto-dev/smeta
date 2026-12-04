import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';

export type ThemeId = 'paper' | 'dusk' | 'graphite' | 'blueprint';
export type ThemePreference = 'auto' | 'paper' | 'dusk';

export const THEME_COLORS: Record<ThemeId, string> = {
  paper: '#f3f6fa',
  dusk: '#0b1220',
  graphite: '#0a0c0f',
  blueprint: '#05141f',
};

export const SYSTEM_THEME_QUERY = '(prefers-color-scheme: dark)';
export const THEME_PREFERENCE_KEY = 'smeta.theme-preference';

export function systemTheme(): 'paper' | 'dusk' {
  return typeof window !== 'undefined' && window.matchMedia(SYSTEM_THEME_QUERY).matches ? 'dusk' : 'paper';
}

export function themePreference(): ThemePreference {
  if (typeof window === 'undefined') return 'auto';
  try {
    const stored = window.localStorage.getItem(THEME_PREFERENCE_KEY);
    return stored === 'paper' || stored === 'dusk' ? stored : 'auto';
  } catch {
    return 'auto';
  }
}

export function resolvedTheme(preference: ThemePreference = themePreference()): 'paper' | 'dusk' {
  return preference === 'auto' ? systemTheme() : preference;
}

export function setThemePreference(preference: ThemePreference): void {
  try {
    window.localStorage.setItem(THEME_PREFERENCE_KEY, preference);
  } catch {
    // Приватный режим может запрещать localStorage; тема всё равно применится на сессию.
  }
  applyTheme(resolvedTheme(preference));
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

/** В режиме «Авто» следует за системой; ручной выбор не перебивает. */
export function watchSystemTheme(): () => void {
  if (stopWatching) return stopWatching;

  const media = window.matchMedia(SYSTEM_THEME_QUERY);
  const onChange = () => {
    if (themePreference() === 'auto') applyTheme(systemTheme());
  };
  media.addEventListener('change', onChange);
  stopWatching = () => {
    media.removeEventListener('change', onChange);
    stopWatching = null;
  };
  return stopWatching;
}
