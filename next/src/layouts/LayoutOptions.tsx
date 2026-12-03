import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ListFilter,
  Menu,
  Plus,
  Search,
  Settings2,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Logo } from '../design';

interface MockItem {
  name: string;
  category: string;
  unit: string;
  price: number;
  quantity?: number;
}

const ITEMS: MockItem[] = [
  {
    name: 'Монтаж радиатора (без подводящих сетей)',
    category: 'Отопление',
    unit: 'шт',
    price: 400_000,
    quantity: 2,
  },
  { name: 'Монтаж дизайн-радиаторов', category: 'Отопление', unit: 'шт', price: 900_000 },
  {
    name: 'Труба Ø32-Ø40 (PPR) с фиксацией по полу',
    category: 'Прокладка труб',
    unit: 'м.п.',
    price: 45_000,
    quantity: 12,
  },
  { name: 'Установка водяного счетчика 1/2', category: 'Водоснабжение', unit: 'шт', price: 350_000 },
  { name: 'Монтаж коллектора теплого пола с насосом', category: 'Теплый пол', unit: 'шт', price: 550_000 },
  { name: 'Установка унитаза', category: 'Сантехника', unit: 'шт', price: 360_000 },
  { name: 'Монтаж смесителя для раковины', category: 'Сантехника', unit: 'шт', price: 150_000, quantity: 2 },
  { name: 'Врезка в трубопровод DN 32-63', category: 'Прокладка труб', unit: 'шт', price: 360_000 },
  { name: 'Опрессовка отопления (до 7 радиаторов)', category: 'Отопление', unit: 'шт', price: 500_000 },
  { name: 'Монтаж водяной воздушной завесы', category: 'Отопление', unit: 'шт', price: 720_000 },
];

const money = (value: number): string =>
  new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(
    value / 100,
  );

function Chips({ small = false }: { small?: boolean }) {
  const labels = ['Все', 'Отопление', 'Теплый пол', 'Водоснабжение', 'Котельные'];
  return (
    <div className="flex shrink-0 gap-1.5 overflow-hidden px-3 py-1.5">
      {labels.map((label, index) => (
        <span
          key={label}
          className={`shrink-0 rounded-full border px-3 font-medium ${
            index === 0
              ? 'border-accent/30 bg-accent-soft text-accent-strong'
              : 'border-line bg-surface text-muted'
          } ${small ? 'py-0.5 text-[12px]' : 'py-1 text-[13px]'}`}
        >
          {label}
        </span>
      ))}
    </div>
  );
}

function SearchBox({ height = 'h-10', hint = 'Поиск: труба 32' }: { height?: string; hint?: string }) {
  return (
    <div
      className={`flex ${height} items-center gap-2 rounded-control border border-line bg-raised px-3 text-[13px] text-subtle`}
    >
      <Search className="h-4 w-4 shrink-0" />
      <span className="truncate">{hint}</span>
      <X className="ml-auto h-4 w-4 shrink-0" />
    </div>
  );
}

function SettingsButton() {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-control border border-line bg-raised text-muted">
      <Settings2 className="h-4 w-4" />
    </span>
  );
}

function FilterButton({ height = 'h-10' }: { height?: string }) {
  return (
    <span
      className={`grid ${height} w-10 shrink-0 place-items-center rounded-control border border-line bg-raised text-muted`}
    >
      <SlidersHorizontal className="h-4 w-4" />
    </span>
  );
}

function RowList({ items = ITEMS, dense = false }: { items?: MockItem[]; dense?: boolean }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      {items.map((item) => (
        <div
          key={item.name}
          className={`flex items-center gap-3 border-b border-line px-3 ${dense ? 'h-12' : 'h-14'}`}
        >
          <div className="min-w-0 flex-1">
            <p className={`truncate font-medium text-ink ${dense ? 'text-[13px]' : 'text-[14px]'}`}>
              {item.name}
            </p>
            <p className="truncate text-[11px] text-subtle">
              {item.category} · {item.unit}
            </p>
          </div>
          <span
            className={`shrink-0 font-mono tabular-nums text-ink ${dense ? 'text-[13px]' : 'text-[14px]'}`}
          >
            {money(item.price)}
          </span>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-control border border-line bg-raised text-ink">
            <Plus className="h-4 w-4" />
          </span>
        </div>
      ))}
    </div>
  );
}

function HeaderMini() {
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line px-3">
      <Logo className="h-8 w-8" />
      <span className="text-[14px] font-bold text-ink">СметаПро</span>
      <span className="ml-1 flex items-center gap-0.5 text-[12px] text-muted">
        Сантехника <ChevronDown className="h-3 w-3" />
      </span>
      <span className="ml-auto">
        <SettingsButton />
      </span>
    </header>
  );
}

function BottomPeek({ withTotal = true }: { withTotal?: boolean }) {
  return (
    <div className="flex h-11 shrink-0 items-center gap-2 border-t border-line bg-surface px-3">
      <ShoppingBag className="h-4 w-4 text-subtle" />
      <span className="text-[12px] text-muted">Смета · 12 поз.</span>
      {withTotal ? (
        <span className="ml-auto font-mono text-[14px] tabular-nums text-ink">45 600 ₽</span>
      ) : null}
      <ChevronUp className="h-4 w-4 text-subtle" />
    </div>
  );
}

function PhoneV1() {
  return (
    <div className="flex h-dvh flex-col bg-canvas text-ink lg:hidden">
      <HeaderMini />
      <div className="flex shrink-0 items-center gap-2 border-b border-line px-3 py-2">
        <SearchBox height="h-10" />
        <FilterButton />
      </div>
      <Chips small />
      <RowList />
      <div className="flex h-14 shrink-0 items-center justify-between border-t border-line bg-surface px-3">
        <div>
          <p className="text-[11px] text-muted">12 позиций</p>
          <p className="font-mono text-[15px] font-semibold tabular-nums text-ink">45 600 ₽</p>
        </div>
        <span className="flex h-9 items-center gap-1.5 rounded-control bg-accent px-3 text-[13px] font-semibold text-accent-ink">
          К смете <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </div>
  );
}

function DesktopV1() {
  return (
    <div className="hidden h-dvh flex-col bg-canvas text-ink lg:flex">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-4">
        <Logo className="h-9 w-9" />
        <span className="text-[15px] font-bold">СметаПро</span>
        <span className="ml-2 flex items-center gap-1 text-[13px] text-muted">
          Сантехника <ChevronDown className="h-3.5 w-3.5" />
        </span>
        <div className="mx-3 flex h-10 min-w-0 flex-1 items-center gap-2 rounded-control border border-line bg-raised px-3 text-[13px] text-subtle">
          <Search className="h-4 w-4" /> Поиск по названию, категории или синониму
          <span className="ml-auto rounded border border-line px-1.5 py-0.5 text-[10px]">⌘K</span>
        </div>
        <SettingsButton />
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className="w-52 shrink-0 space-y-1 border-r border-line p-3">
          <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle">
            Разделы
          </p>
          {[
            'Все разделы',
            'Отопление',
            'Теплый пол',
            'Водоснабжение',
            'Котельные',
            'Канализация',
            'Прокладка труб',
            'Сантехника',
          ].map((label, index) => (
            <div
              key={label}
              className={`flex h-9 items-center justify-between rounded-control px-2 text-[13px] ${
                index === 0 ? 'bg-accent-soft font-semibold text-accent-strong' : 'text-muted'
              }`}
            >
              {label}
              <span className="text-[10px] text-subtle">{index === 0 ? '272' : '24'}</span>
            </div>
          ))}
        </aside>
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-10 shrink-0 items-center gap-3 border-b border-line px-4 text-[12px] text-muted">
            <span>272 позиции</span>
            <span className="ml-auto">Сначала частые</span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {ITEMS.map((item) => (
              <div
                key={item.name}
                className="grid h-14 grid-cols-[1fr_70px_110px_44px] items-center gap-3 border-b border-line px-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium text-ink">{item.name}</p>
                  <p className="truncate text-[11px] text-subtle">{item.category}</p>
                </div>
                <span className="text-[12px] text-muted">{item.unit}</span>
                <span className="text-right font-mono text-[14px] tabular-nums text-ink">
                  {money(item.price)}
                </span>
                <span className="grid h-8 w-8 place-items-center rounded-control border border-line bg-raised">
                  <Plus className="h-4 w-4" />
                </span>
              </div>
            ))}
          </div>
        </main>
        <aside className="w-80 shrink-0 border-l border-line p-4">
          <div className="rounded-card border border-line bg-surface p-4 shadow-card">
            <p className="text-[11px] text-subtle">Смета № 261203-01</p>
            <p className="mt-1 font-mono text-[24px] font-semibold tabular-nums text-ink">45 600 ₽</p>
            <p className="mt-1 text-[12px] text-muted">12 позиций · скидка 5%</p>
            <div className="mt-3 space-y-1.5 border-t border-dashed border-line pt-3 text-[12px]">
              <div className="flex justify-between text-muted">
                <span>Работы</span>
                <span className="font-mono text-ink">38 000 ₽</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Материалы</span>
                <span className="font-mono text-ink">7 600 ₽</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Скидка</span>
                <span className="font-mono text-accent-strong">−1 900 ₽</span>
              </div>
            </div>
            <span className="mt-4 flex h-10 items-center justify-center gap-1 rounded-control bg-accent text-[13px] font-semibold text-accent-ink">
              Открыть смету <ChevronRight className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 rounded-card border border-dashed border-line p-3 text-[12px] leading-5 text-muted">
            Правая панель сворачивается в рейл 48 px — список получает всю ширину.
          </div>
        </aside>
      </div>
    </div>
  );
}

function PhoneV2() {
  return (
    <div className="flex h-dvh flex-col bg-canvas text-ink lg:hidden">
      <header className="flex h-11 shrink-0 items-center gap-2 border-b border-line px-3">
        <Logo className="h-7 w-7" />
        <span className="text-[13px] font-bold">СметаПро</span>
        <span className="ml-1 text-[12px] text-muted">Сантехника</span>
        <span className="ml-auto">
          <SettingsButton />
        </span>
      </header>
      <div className="flex shrink-0 items-center gap-2 border-b border-line px-3 py-1.5">
        <SearchBox height="h-10" />
        <FilterButton />
      </div>
      <Chips small />
      <div className="min-h-0 flex-1 overflow-y-auto">
        {ITEMS.map((item) => (
          <div key={item.name} className="flex h-14 items-center gap-3 border-b border-line px-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-medium">{item.name}</p>
              <p className="text-[11px] text-subtle">
                {item.category} · {money(item.price)} / {item.unit}
              </p>
            </div>
            {item.quantity ? (
              <span className="grid h-8 min-w-8 place-items-center rounded-control bg-accent-soft px-1.5 font-mono text-[12px] font-semibold text-accent-strong">
                {item.quantity}
              </span>
            ) : null}
            <span className="grid h-8 w-8 place-items-center rounded-control border border-line bg-raised">
              <Plus className="h-4 w-4" />
            </span>
          </div>
        ))}
      </div>
      <BottomPeek />
    </div>
  );
}

function DesktopV2() {
  return (
    <div className="hidden h-dvh flex-col bg-canvas text-ink lg:flex">
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-line px-4">
        <Logo className="h-8 w-8" />
        <span className="text-[14px] font-bold">СметаПро</span>
        <span className="text-[13px] text-muted">Сантехника</span>
        <div className="mx-4 flex h-9 flex-1 items-center gap-2 rounded-control border border-line bg-raised px-3 text-[13px] text-subtle">
          <Search className="h-4 w-4" /> Поиск
        </div>
        <SettingsButton />
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className="flex w-14 shrink-0 flex-col items-center gap-2 border-r border-line py-3">
          {['Все', 'Отоп', 'Тепл', 'Вода', 'Котл', 'Кан'].map((label, index) => (
            <span
              key={label}
              className={`grid h-10 w-10 place-items-center rounded-control text-[10px] font-semibold ${
                index === 0 ? 'bg-accent-soft text-accent-strong' : 'text-muted'
              }`}
            >
              {label}
            </span>
          ))}
        </aside>
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-10 shrink-0 items-center gap-2 border-b border-line px-4">
            <span className="text-[12px] text-muted">272 позиции</span>
            <span className="ml-auto flex items-center gap-1 text-[12px] text-muted">
              <ListFilter className="h-3.5 w-3.5" /> Фильтры
            </span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {ITEMS.map((item) => (
              <div key={item.name} className="flex h-14 items-center gap-4 border-b border-line px-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium">{item.name}</p>
                  <p className="text-[11px] text-subtle">
                    {item.category} · {item.unit}
                  </p>
                </div>
                <span className="font-mono text-[14px] tabular-nums">{money(item.price)}</span>
                {item.quantity ? (
                  <span className="grid h-8 min-w-8 place-items-center rounded-control bg-accent-soft font-mono text-[12px] font-semibold text-accent-strong">
                    {item.quantity}
                  </span>
                ) : null}
                <span className="grid h-8 w-8 place-items-center rounded-control border border-line bg-raised">
                  <Plus className="h-4 w-4" />
                </span>
              </div>
            ))}
          </div>
        </main>
        <aside className="flex w-14 shrink-0 flex-col items-center justify-between border-l border-line py-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-accent text-[11px] font-bold text-accent-ink">
            12
          </span>
          <span className="rotate-180 font-mono text-[13px] font-semibold text-ink [writing-mode:vertical-rl]">
            45 600 ₽
          </span>
          <ChevronRight className="h-4 w-4 text-subtle" />
        </aside>
      </div>
    </div>
  );
}

function PhoneV3() {
  return (
    <div className="flex h-dvh flex-col bg-canvas text-ink lg:hidden">
      <header className="flex h-11 shrink-0 items-center gap-2 border-b border-line px-3">
        <Menu className="h-5 w-5 text-muted" />
        <span className="text-[14px] font-bold">Каталог</span>
        <span className="ml-auto">
          <SettingsButton />
        </span>
      </header>
      <div className="flex shrink-0 items-center gap-2 border-b border-line px-3 py-1.5">
        <SearchBox height="h-9" hint="Поиск" />
        <FilterButton height="h-9" />
      </div>
      <div className="grid h-8 shrink-0 grid-cols-[1fr_42px_82px] items-center border-b border-line bg-sunken px-3 text-[10px] font-semibold uppercase tracking-[0.06em] text-subtle">
        <span>Наименование</span>
        <span className="text-right">Кол.</span>
        <span className="text-right">Сумма</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {ITEMS.map((item) => (
          <div
            key={item.name}
            className="grid h-12 grid-cols-[1fr_42px_82px] items-center gap-1 border-b border-line px-3"
          >
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium">{item.name}</p>
              <p className="text-[10px] text-subtle">
                {item.unit} · {money(item.price)}
              </p>
            </div>
            <span className="text-right font-mono text-[12px] tabular-nums text-muted">
              {item.quantity ?? '—'}
            </span>
            <span className="text-right font-mono text-[13px] font-semibold tabular-nums">
              {money(item.price * (item.quantity ?? 1))}
            </span>
          </div>
        ))}
      </div>
      <div className="flex h-11 shrink-0 items-center border-t border-line bg-surface px-3">
        <span className="text-[12px] text-muted">12 позиций · 45 600 ₽</span>
        <span className="ml-auto flex items-center gap-1 text-[12px] font-semibold text-accent-strong">
          Смета <ChevronUp className="h-3.5 w-3.5" />
        </span>
      </div>
    </div>
  );
}

function DesktopV3() {
  return (
    <div className="hidden h-dvh flex-col bg-canvas text-ink lg:flex">
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-line px-4">
        <Logo className="h-8 w-8" />
        <span className="text-[14px] font-bold">СметаПро</span>
        <span className="text-[13px] text-muted">Сантехника</span>
        <div className="mx-4 flex h-9 w-80 items-center gap-2 rounded-control border border-line bg-raised px-3 text-[13px] text-subtle">
          <Search className="h-4 w-4" /> Поиск
        </div>
        <span className="ml-auto">
          <SettingsButton />
        </span>
      </header>
      <div className="flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-10 shrink-0 items-center gap-3 border-b border-line px-4 text-[12px] text-muted">
            <span>272 позиции</span>
            <span>Сначала частые</span>
            <span className="ml-auto">Скидка 5%</span>
          </div>
          <div className="grid h-8 shrink-0 grid-cols-[1fr_170px_70px_60px_100px_110px_40px] items-center gap-2 border-b border-line bg-sunken px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-subtle">
            <span>Наименование</span>
            <span>Категория</span>
            <span className="text-right">Кол.</span>
            <span>Ед.</span>
            <span className="text-right">Цена</span>
            <span className="text-right">Сумма</span>
            <span />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {ITEMS.map((item) => (
              <div
                key={item.name}
                className="grid h-11 grid-cols-[1fr_170px_70px_60px_100px_110px_40px] items-center gap-2 border-b border-line px-4"
              >
                <span className="truncate text-[13px] font-medium">{item.name}</span>
                <span className="truncate text-[12px] text-muted">{item.category}</span>
                <span className="text-right font-mono text-[12px] tabular-nums">{item.quantity ?? '—'}</span>
                <span className="text-[12px] text-muted">{item.unit}</span>
                <span className="text-right font-mono text-[12px] tabular-nums">{money(item.price)}</span>
                <span className="text-right font-mono text-[13px] font-semibold tabular-nums">
                  {money(item.price * (item.quantity ?? 1))}
                </span>
                <span className="grid h-7 w-7 place-items-center rounded border border-line bg-raised">
                  <Plus className="h-3.5 w-3.5" />
                </span>
              </div>
            ))}
          </div>
        </main>
        <aside className="w-64 shrink-0 border-l border-line p-3">
          <p className="text-[11px] text-subtle">Смета № 261203-01</p>
          <p className="mt-1 font-mono text-[22px] font-semibold tabular-nums">45 600 ₽</p>
          <p className="text-[12px] text-muted">12 позиций</p>
          <div className="mt-3 space-y-1 border-t border-dashed border-line pt-2 text-[12px]">
            <div className="flex justify-between text-muted">
              <span>Работы</span>
              <span className="font-mono text-ink">38 000 ₽</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Материалы</span>
              <span className="font-mono text-ink">7 600 ₽</span>
            </div>
          </div>
          <span className="mt-3 flex h-9 items-center justify-center rounded-control border border-line-strong bg-raised text-[12px] font-semibold">
            Открыть смету
          </span>
        </aside>
      </div>
    </div>
  );
}

function PhoneV4() {
  return (
    <div className="relative flex h-dvh flex-col bg-canvas text-ink lg:hidden">
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-3">
        <div className="flex h-10 flex-1 items-center gap-2 rounded-control border border-line bg-raised px-3 text-[14px] text-ink">
          <Search className="h-4 w-4 text-subtle" />
          <span className="truncate">труба</span>
          <X className="ml-auto h-4 w-4 text-subtle" />
        </div>
        <FilterButton height="h-10" />
      </div>
      <div className="flex shrink-0 gap-1.5 overflow-hidden px-3 py-1.5">
        {['Все', 'Отопление', 'Водоснабжение', 'Трубы'].map((label, index) => (
          <span
            key={label}
            className={`shrink-0 rounded-full border px-3 py-0.5 text-[12px] ${
              index === 0
                ? 'border-accent/30 bg-accent-soft font-semibold text-accent-strong'
                : 'border-line text-muted'
            }`}
          >
            {label}
          </span>
        ))}
      </div>
      <div className="flex h-7 shrink-0 items-center px-3 text-[11px] text-subtle">Найдено 12 позиций</div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {ITEMS.slice(0, 8).map((item) => (
          <div key={item.name} className="flex h-14 items-center gap-3 border-b border-line px-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-medium">{item.name}</p>
              <p className="text-[11px] text-subtle">{item.category}</p>
            </div>
            <span className="font-mono text-[14px] tabular-nums">{money(item.price)}</span>
            <span className="grid h-8 w-8 place-items-center rounded-control bg-accent text-accent-ink">
              <Plus className="h-4 w-4" />
            </span>
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex h-12 items-center gap-2 rounded-full border border-line bg-surface/95 px-3 shadow-pop backdrop-blur">
        <span className="text-[12px] text-muted">12 поз.</span>
        <span className="ml-auto font-mono text-[15px] font-semibold">45 600 ₽</span>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-accent-ink">
          <ChevronUp className="h-4 w-4" />
        </span>
      </div>
    </div>
  );
}

function DesktopV4() {
  return (
    <div className="hidden h-dvh bg-canvas text-ink lg:flex">
      <aside className="flex w-72 shrink-0 flex-col border-r border-line p-4">
        <div className="flex items-center gap-2">
          <Logo className="h-8 w-8" />
          <span className="text-[14px] font-bold">СметаПро</span>
        </div>
        <div className="mt-4 flex h-11 items-center gap-2 rounded-control border border-line bg-raised px-3 text-[14px]">
          <Search className="h-4 w-4 text-subtle" /> труба
          <X className="ml-auto h-4 w-4 text-subtle" />
        </div>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle">Разделы</p>
        <div className="mt-1 space-y-0.5">
          {['Все', 'Отопление', 'Теплый пол', 'Водоснабжение', 'Котельные', 'Канализация'].map(
            (label, index) => (
              <div
                key={label}
                className={`flex h-9 items-center justify-between rounded-control px-2 text-[13px] ${
                  index === 0 ? 'bg-accent-soft font-semibold text-accent-strong' : 'text-muted'
                }`}
              >
                {label}
                <span className="text-[10px] text-subtle">{index === 0 ? '272' : '24'}</span>
              </div>
            ),
          )}
        </div>
        <div className="mt-auto rounded-card border border-line bg-surface p-3">
          <p className="text-[11px] text-subtle">Смета</p>
          <p className="font-mono text-[18px] font-semibold">45 600 ₽</p>
          <p className="text-[11px] text-muted">12 позиций</p>
        </div>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-10 shrink-0 items-center gap-2 border-b border-line px-4 text-[12px] text-muted">
          <span>12 позиций</span>
          <span className="ml-auto">Сначала частые</span>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {ITEMS.map((item) => (
            <div key={item.name} className="flex h-14 items-center gap-4 border-b border-line px-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium">{item.name}</p>
                <p className="text-[11px] text-subtle">
                  {item.category} · {item.unit}
                </p>
              </div>
              <span className="font-mono text-[14px] tabular-nums">{money(item.price)}</span>
              <span className="grid h-8 w-8 place-items-center rounded-control border border-line bg-raised">
                <Plus className="h-4 w-4" />
              </span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export function LayoutOptions({ variant }: { variant: number }) {
  if (variant === 2)
    return (
      <>
        <PhoneV2 />
        <DesktopV2 />
      </>
    );
  if (variant === 3)
    return (
      <>
        <PhoneV3 />
        <DesktopV3 />
      </>
    );
  if (variant === 4)
    return (
      <>
        <PhoneV4 />
        <DesktopV4 />
      </>
    );
  return (
    <>
      <PhoneV1 />
      <DesktopV1 />
    </>
  );
}
