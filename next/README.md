# СметаПро 3.6.0
Новая версия приложения для строительных смет: офлайн-каталог, быстрый поиск, смета со скидкой, PDF и HTML-бэкап. Работает как **PWA** на GitHub Pages и как **Android-приложение** (Capacitor). Старая версия 2.3.1 осталась в корне репозитория как запасной вариант.

![Светлая тема](docs/preset-b-light.png)

## Что умеет

- **поиск-first**: сверху только поиск, остальное — список; на телефоне 10–11 строк вместо 1–2 карточек;
- 4 профиля каталога и 461 позиция — внутри приложения, без интернета;
- поиск по названию, категории, синонимам и опечаткам; подсказки, подсветка, короткий ввод «тру 32», транслит и добор из других профилей;
- смета в нижней полосе и выдвижной панели: количество 0,5, редактирование цены, своя позиция, удаление с отменой;
- скидка только на работы, реквизиты, дата, заказчик, объект, примечание;
- автосохранение в IndexedDB, сохранение последней правки при закрытии вкладки;
- векторный PDF на Golos Text и JetBrains Mono, кириллица и ₽;
- автономный HTML-бэкап и восстановление (JSON внутри);
- обновление каталога с GitHub с версией, проверкой и откатом на встроенную базу;
- «Светлая тема» днём и «Тёмная тема» автоматически по системной теме;
- PWA с явной плашкой обновления;
- подписанный APK 3.6.0, старая синяя иконка и splash.

## Стек

| Слой | Версия |
|---|---|
| React / React DOM | 19.3.1 |
| Vite | 8.4.1 |
| TypeScript strict | 7.0.2 |
| Tailwind CSS | 4.3.5 |
| UI | Base UI + shadcn preset Nova/Indigo |
| Шрифт | Inter |
| Dexie | 4.4.7 |
| Zod | 4.6.7 |
| Zustand | 5.1.0 |
| pdf-lib + @pdf-lib/fontkit | 1.17.1 / 1.1.1 |
| Capacitor | 9.0.0 |
| Vitest + fast-check | 5.1.2 / 4.11.0 |
| Biome | 2.6.9 |

## Быстрый старт

```bash
cd next
npm ci
npm run dev          # http://localhost:3000
npm run dev -- --open
```

Витрина дизайн-системы: [http://localhost:3000/?design](http://localhost:3000/?design) — только dev.

## Скрипты

| Скрипт | Что делает |
|---|---|
| `dev` | Dev-сервер Vite |
| `build` | Веб-сборка для GitHub Pages, base `/smeta/` |
| `build:local` | Веб-сборка с base `/` для локального preview |
| `build:android` | Сборка для Capacitor, base `/`, без service worker |
| `sync:android` | `build:android` + `cap sync android` |
| `android:debug` | Debug APK (Windows, Gradle wrapper) |
| `android:release` | Подписанный release APK (Windows) |
| `lint` | Biome |
| `typecheck` | `tsc --noEmit` |
| `test` | Vitest |
| `preview` | Preview собранной версии |

## Android

```bash
cd next
npm run sync:android
cd android
./gradlew assembleRelease   # Windows: gradlew.bat
```

Готовые файлы: [`artifacts/smetapro-3.6.0-release.apk`](artifacts/smetapro-3.6.0-release.apk) и [`artifacts/smetapro-3.6.0-debug.apk`](artifacts/smetapro-3.6.0-debug.apk).

- `appId`: `ru.smetapro.app`, `versionCode 30600`, `versionName 3.6.0`;
- подпись — тем же ключом, что и 2.x, поэтому APK ставится поверх;
- `android/keystore.properties`, `*.jks` и `local.properties` не коммитятся;
- иконки и splash генерируются из `public/icon.svg` и `public/icon-foreground.svg`;
- системные панели следуют теме: тёмные иконки на «Тихом холоде», светлые на «Тихой ночи».

## Данные

Встроенный каталог лежит в `public/app-data/` (4 профиля, `dataVersion 1.1.0`). Скачанный каталог хранится в IndexedDB и имеет приоритет; откат удаляет его и возвращает встроенный.

Обновление идёт с `https://raw.githubusercontent.com/getto-dev/smeta/main/data/`:

1. «Настройки» → «Проверить обновления»;
2. сравнение версий;
3. скачивание и валидация всех профилей;
4. сохранение и перезагрузка;
5. при необходимости — «Вернуть встроенную».

## Документы

- [DESIGN.md](DESIGN.md) — дизайн-система и правила.
- [LAYOUTS.md](LAYOUTS.md) — варианты компоновки списка (выбран поиск-first).
- [DARK-READABILITY.md](DARK-READABILITY.md) — читаемость тёмной темы и варианты.
- [THEMES.md](THEMES.md) — три пары светлая/тёмная с нуля, токены и контраст.
- [SEARCH.md](SEARCH.md) — варианты поиска и рекомендация.
- [ICONS.md](ICONS.md) — варианты иконки приложения.
- [CHANGELOG.md](CHANGELOG.md) — что сделано.
- [QA.md](QA.md) — чек-лист перед релизом.
- [docs/](docs/) — скриншоты, логотип, пример PDF.

## Структура

```
src/
  domain/            деньги, смета, нумерация, каталог, поиск, версии
  infrastructure/    Dexie, каталог, PDF/HTML, файлы, Capacitor
  app/               экраны, состояние, темы, PWA-обновления
  design/            токены, компоненты, витрина
```

Правило зависимостей: `domain` не знает про React, БД и платформу; UI вызывает домен, инфраструктура реализует порты.

## Проверки

- 34 unit-теста (`npm test`);
- Lighthouse: accessibility 100, best practices 100, SEO 100;
- проверены поиск, добавление, скидка, перезагрузка, PDF, HTML-восстановление, обновление/откат каталога, APK на эмуляторе.

## Ограничения

- Одна активная смета; список смет — следующий этап.
- Автоматического переноса данных из 2.x нет — используйте HTML-бэкап старой версии.
- Публикация на GitHub Pages: workflow собирает `next/` и публикует `next/dist`; старый код в корне остаётся для истории.
