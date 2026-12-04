# СметаПро

Актуальная версия — **4.1.0** в папке [`next/`](next/README.md): React 19, Vite 8, TypeScript 7, Dexie 4, поиск-first компоновка, shadcn preset Nova/Indigo, Slate Indigo, поиск с подсказками, Base UI, Sonner, rem-типографика, старая синяя иконка, PDF по образцу «СЧЕТ», HTML-бэкап, обновление каталога и Android APK.

| | |
|---|---|
| Приложение | [next/README.md](next/README.md) |
| Дизайн | [next/DESIGN.md](next/DESIGN.md) |
| Изменения | [next/CHANGELOG.md](next/CHANGELOG.md) |
| QA | [next/QA.md](next/QA.md) |
| APK | [next/artifacts/smetapro-4.1.0-release.apk](next/artifacts/smetapro-4.1.0-release.apk) |

```bash
cd next
npm ci
npm run dev
```

GitHub Pages собирает `next/` и публикует `next/dist` по пути `/smeta/`.

## Старая версия 2.3.1

Код в корне репозитория — прежняя версия на React 19 + Vite 6 + Zustand. Она остаётся рабочей для сравнения и как запасной вариант:

```bash
npm ci
npm run dev
npm run build:web
npm run android:release
```

Старые документы: [аудит старой версии](AUDIT.md), [PWA-аудит](AUDIT-PWA.md), [план](PLAN.md), [релиз](RELEASE.md), [QA](QA-CHECKLIST.md).
