# Деплой на GitHub Pages

## Текущее состояние

- Задеплоено **3.4.0**: темы «Тихий холод / Тихая ночь», поиск с подсказками, Base UI, Sonner, мобильная полировка, старая синяя иконка, fallback Samsung Keyboard.
- Pages → Source: **GitHub Actions**.
- Workflows: `Deploy to GitHub Pages`, `Next app CI`, `Release APK`.
- Legacy-CI корневого приложения 2.0.1/2.3.1 удалён: production — `next/`.

## Как обновлять

1. Меняйте `next/`.
2. Commit + push в `main`.
3. `Deploy to GitHub Pages` соберёт `next/` и опубликует `next/dist`.
4. Проверьте запуск: Actions → `Deploy to GitHub Pages` → success.

Ручной запуск: Actions → `Deploy to GitHub Pages` → Run workflow.

## После деплоя

Откройте `https://getto-dev.github.io/smeta/`.

Если видите старую версию — её держит service worker:

- Ctrl+F5 / жесткое обновление;
- или DevTools → Application → Service Workers → Unregister;
- или приватное окно.

В установленной PWA нажмите плашку «Доступно обновление».

## APK

Pages публикует только PWA. Локальный APK 3.4.0 лежит в `next/artifacts/smetapro-3.4.0-release.apk`; APK по тегу собирает workflow `Release APK` (нужны secrets с ключом подписи).

## Если workflow упал

Пришлите ссылку на запуск Actions. Проверьте:

- Settings → Pages → Source = GitHub Actions;
- в `next/package-lock.json` есть все зависимости;
- build не содержит `/assets/` без `/smeta/`.
