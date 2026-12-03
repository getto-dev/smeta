import { BookOpen, Calculator, Check, FileText, PackageSearch, Settings2, WifiOff } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { applyTheme, systemTheme, type ThemeId } from '../app/theme';
import { calculateTotals, toEstimateLine } from '../domain/estimate';
import { formatMoney, kopecks } from '../domain/money';
import {
  Badge,
  Button,
  Card,
  CatalogRow,
  EmptyState,
  EstimateRow,
  Field,
  IconButton,
  SearchField,
  SectionLabel,
  SegmentedControl,
  TotalsCard,
} from './components';
import { Logo } from './Logo';

const THEMES = [
  { id: 'paper', label: 'Тихий холод', note: 'светлая, для солнца' },
  { id: 'dusk', label: 'Тихая ночь', note: 'тёмная автоматически' },
  { id: 'graphite', label: 'Графит', note: 'индустриальный' },
  { id: 'blueprint', label: 'Чертёж', note: 'технический' },
] as const;

const SWATCHES = [
  ['canvas', '--c-canvas'],
  ['surface', '--c-surface'],
  ['raised', '--c-raised'],
  ['sunken', '--c-sunken'],
  ['ink', '--c-ink'],
  ['muted', '--c-muted'],
  ['line', '--c-line'],
  ['accent', '--c-accent'],
  ['accent-soft', '--c-accent-soft'],
  ['success', '--c-success'],
  ['danger', '--c-danger'],
  ['warning', '--c-warning'],
] as const;

const demoLines = [
  toEstimateLine({
    id: 'radiator',
    name: 'Монтаж радиатора',
    priceKopecks: 400_000,
    quantity: 2,
    kind: 'work',
  }),
  toEstimateLine({ id: 'material', name: 'Радиатор', priceKopecks: 900_000, quantity: 2, kind: 'material' }),
];

const demoTotals = calculateTotals(demoLines, 10);
const demoEmptyTotals = calculateTotals([], 0);

function Block({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-bold tracking-[-0.01em] text-ink">{title}</h2>
        {hint ? <p className="mt-1 text-[14px] leading-6 text-muted">{hint}</p> : null}
      </div>
      {children}
    </section>
  );
}

function PhoneFrame({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="mx-auto flex h-full w-full max-w-[400px] rounded-[30px] border border-line-strong bg-sunken p-2 shadow-pop">
      <div className="flex min-h-[620px] w-full flex-col overflow-hidden rounded-[23px] border border-line bg-canvas">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <div className="flex items-center gap-2">
            <Logo className="h-9 w-9" />
            <div>
              <p className="text-[14px] font-bold leading-tight text-ink">СметаПро</p>
              <p className="text-[13px] leading-tight text-subtle">Сантехника</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <WifiOff className="h-3.5 w-3.5 text-success" />
            <Badge tone="success">офлайн</Badge>
          </div>
        </div>
        <div className="flex-1 p-4">{children}</div>
        {footer ?? null}
      </div>
    </div>
  );
}

function DemoCatalog() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const categories = [
    { value: 'all', label: 'Все' },
    { value: 'plumbing', label: 'Сантехника' },
    { value: 'heating', label: 'Отопление' },
  ];

  return (
    <div className="space-y-3">
      <SegmentedControl
        label="Раздел"
        options={[
          { value: 'catalog', label: 'Каталог' },
          { value: 'estimate', label: 'Смета (2)' },
        ]}
        value="catalog"
        onChange={() => undefined}
      />
      <SearchField value={query} onChange={setQuery} placeholder="Например: унитаз" />
      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={category === item.value}
            onClick={() => setCategory(item.value)}
            className={
              category === item.value
                ? 'min-h-11 shrink-0 rounded-full border border-accent/30 bg-accent-soft px-3.5 text-[14px] font-semibold text-accent-strong'
                : 'min-h-11 shrink-0 rounded-full border border-line bg-surface px-3.5 text-[14px] font-medium text-muted'
            }
          >
            {item.label}
          </button>
        ))}
      </div>
      <CatalogRow
        name="Унитаз"
        description="Напольный, компакт, керамика"
        price={kopecks(360_000)}
        unit="шт"
        tag="Сантехника"
        onAdd={() => undefined}
      />
      <CatalogRow
        name="Инсталляция рамы унитаза"
        description="Сборка рамы, крепление, подключение"
        price={kopecks(720_000)}
        unit="шт"
        onAdd={() => undefined}
      />
    </div>
  );
}

function DemoEstimate() {
  const [quantity, setQuantity] = useState(2);
  const totals = calculateTotals(demoLines, 10);

  return (
    <div className="flex h-full flex-col gap-3">
      <SegmentedControl
        label="Раздел"
        options={[
          { value: 'catalog', label: 'Каталог' },
          { value: 'estimate', label: 'Смета (2)' },
        ]}
        value="estimate"
        onChange={() => undefined}
      />
      <div className="flex-1 space-y-1 rounded-card border border-line bg-surface px-4 py-2 shadow-card">
        <EstimateRow
          name="Монтаж радиатора"
          price={kopecks(400_000)}
          quantity={quantity}
          unit="шт"
          onChangeQuantity={setQuantity}
          onRemove={() => undefined}
        />
        <EstimateRow
          name="Радиатор"
          price={kopecks(900_000)}
          quantity={2}
          unit="шт"
          onChangeQuantity={() => undefined}
          onRemove={() => undefined}
        />
      </div>
      <TotalsCard totals={totals} />
      <Button size="lg" className="w-full">
        <FileText className="h-4 w-4" />
        Скачать PDF
      </Button>
    </div>
  );
}

export function DesignSystem() {
  const [theme, setTheme] = useState<ThemeId>(() => systemTheme());

  useEffect(() => {
    applyTheme(theme);
    return () => {
      applyTheme(systemTheme());
    };
  }, [theme]);

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="border-b border-line bg-canvas/90 sm:sticky sm:top-0 sm:z-20 sm:backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-5 py-3">
          <div className="flex items-center gap-2">
            <Logo className="h-10 w-10" />
            <div>
              <p className="text-sm font-bold leading-tight">Дизайн-система</p>
              <p className="text-[12px] leading-tight text-subtle">СметаПро · четыре направления</p>
            </div>
          </div>
          <div className="ml-auto flex flex-wrap gap-1 rounded-control border border-line bg-surface p-1">
            {THEMES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={theme === item.id}
                onClick={() => setTheme(item.id)}
                className={
                  theme === item.id
                    ? 'rounded-[calc(var(--r-control)-4px)] bg-accent px-3 py-1.5 text-[12px] font-semibold text-accent-ink'
                    : 'rounded-[calc(var(--r-control)-4px)] px-3 py-1.5 text-[12px] font-medium text-muted hover:text-ink'
                }
                title={item.note}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-5 py-8">
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {THEMES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTheme(item.id)}
              className={
                theme === item.id
                  ? 'rounded-card border border-accent bg-surface p-4 text-left shadow-card ring-2 ring-accent/25'
                  : 'rounded-card border border-line bg-surface p-4 text-left hover:border-line-strong'
              }
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-ink">{item.label}</span>
                {theme === item.id ? <Check className="h-4 w-4 text-accent-strong" /> : null}
              </div>
              <p className="mt-1 text-[13px] text-muted">{item.note}</p>
            </button>
          ))}
        </section>

        <Block
          title="Логотип"
          hint="Лист сметы: сложенный угол, строки и галочка. Без букв — читается даже в 24 px."
        >
          <Card className="flex flex-wrap items-center gap-6 p-5">
            <Logo className="h-20 w-20" />
            <Logo className="h-12 w-12" />
            <Logo className="h-6 w-6" />
            <div className="min-w-[16rem] flex-1 text-[14px] leading-6 text-muted">
              Знак работает на светлом и тёмном фоне: оранжевый квадрат держит цвет бренда, бумажный лист
              читается как смета, галочка — как закрытый расчёт. Тот же знак идёт в PWA-иконку, favicon и APK.
            </div>
          </Card>
        </Block>

        <Block title="Палитра" hint="Семантические токены: компоненты не знают, светлая тема или тёмная.">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {SWATCHES.map(([name, token]) => (
              <div key={name} className="rounded-control border border-line bg-surface p-2">
                <div
                  className="h-12 rounded-[calc(var(--r-control)-4px)] border border-line"
                  style={{ background: `var(${token})` }}
                />
                <p className="mt-1.5 text-[13px] font-semibold text-ink">{name}</p>
                <code className="text-[12px] text-subtle">{token}</code>
              </div>
            ))}
          </div>
        </Block>

        <Block title="Типографика" hint="Golos Text для интерфейса, JetBrains Mono для чисел и сумм.">
          <Card className="space-y-4 p-5">
            <p className="text-[34px] font-bold leading-[1.05] tracking-[-0.03em] text-ink">
              Смета на монтаж
            </p>
            <p className="text-2xl font-bold tracking-[-0.02em] text-ink">Каталог и итоги</p>
            <p className="max-w-xl text-base leading-7 text-muted">
              Смета собирается в поле, одной рукой. Крупные суммы, понятные подписи и никаких мелких
              элементов, в которые нужно попадать пальцем в перчатке.
            </p>
            <p className="font-mono text-[28px] font-semibold tabular-nums tracking-[-0.02em] text-ink">
              {formatMoney(demoTotals.total)}
            </p>
            <SectionLabel>Итого к оплате · 12 позиций</SectionLabel>
          </Card>
        </Block>

        <Block title="Кнопки и состояния" hint="Минимальная высота 48 px, заметный фокус, понятный disabled.">
          <div className="flex flex-wrap items-center gap-2">
            <Button>
              <Calculator className="h-4 w-4" />В смету
            </Button>
            <Button variant="secondary">Проверить обновления</Button>
            <Button variant="ghost">Отмена</Button>
            <Button variant="danger">Очистить смету</Button>
            <Button disabled>Недоступно</Button>
            <IconButton label="Настройки">
              <Settings2 className="h-4 w-4" />
            </IconButton>
          </div>
        </Block>

        <div className="grid gap-6 lg:grid-cols-2">
          <Block
            title="Поля и поиск"
            hint="Поиск — главный инструмент: 48 px высота, очистка, понятный placeholder."
          >
            <Card className="space-y-4 p-5">
              <SearchField value="" onChange={() => undefined} placeholder="Например: труба 32" />
              <Field label="Заказчик" placeholder="Имя или организация" hint="Попадёт в PDF и HTML-бэкап" />
              <SegmentedControl
                label="Режим"
                options={[
                  { value: 'work', label: 'Работы' },
                  { value: 'material', label: 'Материалы' },
                ]}
                value="work"
                onChange={() => undefined}
              />
            </Card>
          </Block>

          <Block title="Бейджи и статусы" hint="Статус всегда дублируется текстом, не только цветом.">
            <Card className="flex flex-wrap items-center gap-2 p-5">
              <Badge>Черновик</Badge>
              <Badge tone="accent">Обновление</Badge>
              <Badge tone="success">
                <Check className="h-3 w-3" />
                Сохранено
              </Badge>
              <Badge tone="danger">Ошибка</Badge>
            </Card>
            <div className="mt-3">
              <EmptyState
                icon={<PackageSearch className="h-5 w-5" />}
                title="Ничего не найдено"
                description="Проверьте запрос или добавьте свою позицию — она сохранится в смете."
                action={<Button variant="secondary">+ Своя позиция</Button>}
              />
            </div>
          </Block>
        </div>

        <Block
          title="Карточка каталога и строка сметы"
          hint="Одна и та же плотность на телефоне и на десктопе."
        >
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              <CatalogRow
                name="Труба Ø32-Ø40 (PPR) с фиксацией по полу"
                description="Монтаж, крепление, проверка уклона"
                price={kopecks(45_000)}
                unit="м.п."
                tag="Сантехника"
                onAdd={() => undefined}
              />
              <CatalogRow
                name="Монтаж радиатора (без подводящих сетей)"
                description="Сборка радиатора, установка отсекающих кранов"
                price={kopecks(400_000)}
                unit="шт"
                onAdd={() => undefined}
              />
            </div>
            <Card className="px-4 py-2">
              <EstimateRow
                name="Монтаж радиатора"
                price={kopecks(400_000)}
                quantity={2}
                unit="шт"
                onChangeQuantity={() => undefined}
                onRemove={() => undefined}
              />
              <EstimateRow
                name="Радиатор"
                price={kopecks(900_000)}
                quantity={2}
                unit="шт"
                onChangeQuantity={() => undefined}
                onRemove={() => undefined}
              />
            </Card>
          </div>
        </Block>

        <Block title="Итоги" hint="Скидка показывается отдельной строкой и только по работам.">
          <div className="grid gap-4 sm:grid-cols-2">
            <TotalsCard totals={demoTotals} />
            <TotalsCard totals={demoEmptyTotals} />
          </div>
        </Block>

        <Block title="Экраны" hint="Два главных экрана в одном визуальном языке. Ниже — телефонные макеты.">
          <div className="grid gap-6 lg:grid-cols-2">
            <PhoneFrame>
              <DemoCatalog />
            </PhoneFrame>
            <PhoneFrame
              footer={
                <div className="flex items-center justify-between border-t border-line bg-surface px-4 py-3">
                  <div>
                    <p className="text-[13px] font-medium text-subtle">В смете</p>
                    <p className="font-mono text-base font-semibold tabular-nums text-ink">
                      {formatMoney(demoTotals.total)}
                    </p>
                  </div>
                  <Button>
                    К смете
                    <BookOpen className="h-4 w-4" />
                  </Button>
                </div>
              }
            >
              <DemoEstimate />
            </PhoneFrame>
          </div>
        </Block>

        <Block
          title="Принципы"
          hint="Что важно именно для строительной сметы, а не для абстрактного дашборда."
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              [
                'На солнце',
                'Светлая тема по умолчанию, контраст текста не ниже 4.5:1, никаких тонких серых линий.',
              ],
              [
                'Одной рукой',
                'Кнопки 44–48 px, основные действия внизу, поиск и количество — большими целями.',
              ],
              [
                'Цифры решают',
                'Суммы моноширинным шрифтом с табличными цифрами: итог не «прыгает» при вводе.',
              ],
              [
                'Бумажная метафора',
                'Пунктирные разделители итогов, чернильный текст, прохладная бумага — без офисного глянца.',
              ],
              [
                'Честные состояния',
                'Офлайн, сохранение, обновление базы и ошибки — текстом, не только цветом.',
              ],
              ['Печать', 'Экранная типографика совпадает с PDF: те же шрифты, те же отступы, тот же итог.'],
            ].map(([title, text]) => (
              <div key={title} className="rounded-card border border-line bg-surface p-4">
                <p className="text-sm font-bold text-ink">{title}</p>
                <p className="mt-1 text-[12px] leading-5 text-muted">{text}</p>
              </div>
            ))}
          </div>
        </Block>
      </main>

      <footer className="mx-auto max-w-6xl px-5 pb-10 text-[12px] text-subtle">
        Dev-страница: доступна только при{' '}
        <code className="rounded bg-sunken px-1.5 py-0.5 text-ink">npm run dev</code> по адресу{' '}
        <code className="rounded bg-sunken px-1.5 py-0.5 text-ink">/?design</code>. В production-сборку не
        попадает.
      </footer>
    </div>
  );
}
