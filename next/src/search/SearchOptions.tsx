import { ArrowRight, ChevronDown, Clock3, Mic, Plus, Search, SlidersHorizontal, X } from 'lucide-react';

const RECENT = ['труба 32', 'розетка', 'унитаз', 'счётчик'];

const RESULTS = [
  {
    name: 'Труба Ø32-Ø40 (PPR) с фиксацией по полу',
    category: 'Прокладка труб',
    unit: 'м.п.',
    price: '450 ₽',
    inEstimate: false,
  },
  {
    name: 'Труба Ø32 PPR, армированная',
    category: 'Прокладка труб',
    unit: 'м.п.',
    price: '390 ₽',
    inEstimate: true,
  },
  {
    name: 'Труба Ø32-Ø63 (PN20)',
    category: 'Прокладка труб',
    unit: 'м.п.',
    price: '520 ₽',
    inEstimate: false,
  },
  {
    name: 'Отвод Ø32, 45°',
    category: 'Фитинги',
    unit: 'шт',
    price: '120 ₽',
    inEstimate: false,
  },
  {
    name: 'Муфта Ø32, разъёмная',
    category: 'Фитинги',
    unit: 'шт',
    price: '180 ₽',
    inEstimate: false,
  },
  {
    name: 'Тройник Ø32, PPR',
    category: 'Фитинги',
    unit: 'шт',
    price: '210 ₽',
    inEstimate: false,
  },
  {
    name: 'Заглушка Ø32, PPR',
    category: 'Фитинги',
    unit: 'шт',
    price: '90 ₽',
    inEstimate: false,
  },
  {
    name: 'Кран шаровой Ø32, PPR',
    category: 'Фитинги',
    unit: 'шт',
    price: '640 ₽',
    inEstimate: true,
  },
];

function Highlight({ text }: { text: string }) {
  const parts = text.split(/(труба|32)/giu);
  let offset = 0;
  return (
    <>
      {parts.map((part) => {
        const key = `${part}-${offset}`;
        offset += part.length;
        return /^(труба|32)$/iu.test(part) ? (
          <mark key={key} className="rounded bg-accent-soft px-0.5 text-accent-strong">
            {part}
          </mark>
        ) : (
          <span key={key}>{part}</span>
        );
      })}
    </>
  );
}

function SearchField({ value, hint, focused = false }: { value: string; hint?: string; focused?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`flex h-12 min-w-0 flex-1 items-center gap-2 rounded-[14px] border bg-raised px-3 text-[15px] ${
          focused ? 'border-accent ring-2 ring-accent/20' : 'border-line'
        }`}
      >
        <Search className="h-4 w-4 shrink-0 text-subtle" />
        {value ? (
          <>
            <span className="truncate text-ink">{value}</span>
            <X className="ml-auto h-4 w-4 shrink-0 text-subtle" />
          </>
        ) : (
          <span className="truncate text-subtle">{hint}</span>
        )}
      </div>
      <button
        type="button"
        className="grid h-12 w-12 shrink-0 place-items-center rounded-[14px] border border-line bg-raised text-muted"
        aria-label="Фильтры"
      >
        <SlidersHorizontal className="h-5 w-5" />
      </button>
    </div>
  );
}

function RecentChips({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex gap-1.5 overflow-hidden">
      {RECENT.slice(0, compact ? 3 : 4).map((query) => (
        <span
          key={query}
          className="flex shrink-0 items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-[12px] text-muted"
        >
          <Clock3 className="h-3 w-3" />
          {query}
        </span>
      ))}
    </div>
  );
}

function ResultRow({
  item,
  badge = false,
  highlight = true,
}: {
  item: (typeof RESULTS)[number];
  badge?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className="flex min-h-14 items-center gap-3 border-b border-line px-3 py-1.5">
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[15px] font-medium leading-[19px] text-ink">
          {highlight ? <Highlight text={item.name} /> : item.name}
        </p>
        <p className="mt-0.5 text-[12px] leading-4 text-subtle">
          {item.category} · {item.unit}
        </p>
      </div>
      {badge ? (
        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent-strong">
          в смете
        </span>
      ) : null}
      {!badge && item.inEstimate ? (
        <span className="grid h-6 w-6 place-items-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent-strong">
          1
        </span>
      ) : null}
      <span className="shrink-0 font-mono text-[14px] tabular-nums text-ink">{item.price}</span>
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-control border border-line bg-surface text-ink">
        <Plus className="h-4 w-4" />
      </span>
    </div>
  );
}

function BottomBar() {
  return (
    <div className="shrink-0 border-t border-line bg-surface px-3 py-2">
      <div className="flex h-12 items-center rounded-full border border-line bg-raised px-4">
        <span className="text-[12px] text-muted">Смета · 1 поз.</span>
        <span className="ml-auto font-mono text-[15px] font-semibold tabular-nums text-ink">4 000 ₽</span>
        <ChevronDown className="ml-1 h-4 w-4 rotate-180 text-subtle" />
      </div>
    </div>
  );
}

function Suggestions() {
  return (
    <div className="flex h-dvh flex-col bg-canvas text-ink">
      <div className="shrink-0 px-3 pb-2 pt-3">
        <SearchField value="труба 32" focused />
        <div className="mt-2 flex items-center gap-1.5 overflow-hidden">
          <span className="text-[11px] text-subtle">Недавние:</span>
          <RecentChips compact />
        </div>
      </div>
      <div className="flex h-8 shrink-0 items-center px-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-subtle">Подсказки</span>
        <span className="ml-auto text-[11px] text-subtle">14</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {RESULTS.map((item) => (
          <ResultRow key={item.name} item={item} />
        ))}
        <button
          type="button"
          className="mx-3 mt-3 flex h-11 w-[calc(100%-24px)] items-center justify-center gap-1 rounded-control border border-line bg-surface text-[13px] font-semibold text-accent-strong"
        >
          Показать все 14 результатов
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      <BottomBar />
    </div>
  );
}

function Hub() {
  return (
    <div className="flex h-dvh flex-col bg-canvas text-ink">
      <div className="shrink-0 px-3 pb-2 pt-3">
        <SearchField value="" hint="Труба, розетка, унитаз" />
        <div className="mt-2">
          <RecentChips />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3">
        <div className="mt-2 rounded-card border border-line bg-surface p-4">
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-strong">
              <Mic className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-ink">Скажите, что искать</p>
              <p className="text-[12px] leading-4 text-subtle">«труба тридцать два», «розетка на улицу»</p>
            </div>
          </div>
          <p className="mt-3 rounded-control bg-sunken px-3 py-2 text-[12px] leading-4 text-muted">
            Голос работает офлайн на Android, если установлен русский языковой пакет. Если не распознал —
            вернёмся к клавиатуре.
          </p>
        </div>

        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-subtle">Часто добавляете</p>
          <div className="mt-1">
            {RESULTS.slice(0, 3).map((item) => (
              <ResultRow key={item.name} item={item} highlight={false} />
            ))}
          </div>
        </div>

        <div className="mt-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-subtle">Разделы</p>
          <div className="flex flex-wrap gap-1.5">
            {['Отопление', 'Водоснабжение', 'Теплый пол', 'Канализация', 'Фитинги'].map((name) => (
              <span
                key={name}
                className="rounded-full border border-line bg-surface px-3 py-1 text-[12px] text-muted"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
      <BottomBar />
    </div>
  );
}

function Parameters() {
  return (
    <div className="flex h-dvh flex-col bg-canvas text-ink">
      <div className="shrink-0 px-3 pb-1 pt-3">
        <SearchField value="труба" focused />
        <div className="mt-2 flex gap-1.5 overflow-hidden">
          {['Ø32', 'PPR', 'до 1 000 ₽'].map((filter, index) => (
            <span
              key={filter}
              className={`shrink-0 rounded-full border px-3 py-1 text-[12px] ${
                index < 2
                  ? 'border-accent/30 bg-accent-soft font-semibold text-accent-strong'
                  : 'border-line bg-surface text-muted'
              }`}
            >
              {filter}
            </span>
          ))}
          <span className="flex shrink-0 items-center gap-1 rounded-full border border-dashed border-line px-2.5 py-1 text-[12px] text-subtle">
            <SlidersHorizontal className="h-3 w-3" /> ещё
          </span>
        </div>
      </div>

      <div className="mt-2 flex h-9 shrink-0 items-center gap-1 border-b border-line px-3">
        <span className="flex h-full items-center border-b-2 border-accent px-2 text-[12px] font-semibold text-accent-strong">
          Каталог · 12
        </span>
        <span className="flex h-full items-center gap-1 px-2 text-[12px] text-muted">
          В смете <span className="rounded-full bg-accent-soft px-1.5 text-[10px] text-accent-strong">2</span>
        </span>
        <span className="ml-auto flex items-center gap-1 text-[11px] text-subtle">
          по цене <ChevronDown className="h-3 w-3" />
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {RESULTS.map((item) => (
          <ResultRow key={item.name} item={item} badge={item.inEstimate} />
        ))}
      </div>
      <BottomBar />
    </div>
  );
}

export function SearchOptions({ variant }: { variant: number }) {
  if (variant === 2) return <Hub />;
  if (variant === 3) return <Parameters />;
  return <Suggestions />;
}
