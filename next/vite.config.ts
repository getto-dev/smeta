import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * Веб-сборка разворачивается на GitHub Pages по пути /smeta/,
 * локальная сборка и dev — от корня, Android — без service worker.
 */
export default defineConfig(({ mode }) => {
  const isNative = mode === 'native';
  const isLocal = mode === 'local' || mode === 'development';
  const base = isNative ? '/' : isLocal ? '/' : (process.env.BASE_PATH ?? '/smeta/');

  return {
    base,
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      ...(isNative
        ? []
        : [
            VitePWA({
              registerType: 'prompt',
              injectRegister: null,
              manifest: {
                id: base,
                name: 'СметаПро — Строительные сметы',
                short_name: 'СметаПро',
                description: 'Сметы для строительных работ и материалов. Работает офлайн.',
                lang: 'ru',
                dir: 'ltr',
                start_url: base,
                scope: base,
                display: 'standalone',
                theme_color: '#ffffff',
                background_color: '#ffffff',
                categories: ['business', 'productivity'],
                icons: [
                  { src: `${base}pwa-192x192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
                  { src: `${base}pwa-512x512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
                  {
                    src: `${base}pwa-maskable-512x512.png`,
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'maskable',
                  },
                ],
              },
              workbox: {
                cleanupOutdatedCaches: true,
                clientsClaim: true,
                skipWaiting: false,
                globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2,json}'],
                globIgnores: ['**/app-data/snapshot.json'],
              },
            }),
          ]),
    ],
    build: {
      target: 'es2022',
    },
  };
});
