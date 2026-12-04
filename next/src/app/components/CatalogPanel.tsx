import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Plus,
  Search,
  Settings2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button, EmptyState, Field, IconButton, SegmentedControl, Sheet } from '../../design';
import { QuantityStepper } from '../../design/components';
import type { CatalogItem, CatalogProfile, ProfileMeta } from '../../domain/catalog';
import type { EstimateLine } from '../../domain/estimate';
import { createId } from '../../domain/id';
import { formatMoney, type Kopecks, multiplyMoney, rubles } from '../../domain/money';
import { searchCatalogItems } from '../../domain/search';

type SearchItem = CatalogItem & { profileName?: string };

const shortToastName = (name: string): string => (name.length > 84 ? `${name.slice(0, 83)}…` : name);

const RECENT_SEARCH_KEY = 'smeta-next-recent-searches';

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function HighlightedName({ name, query }: { name: string; query: string }) {
  const tokens = query
    .toLowerCase()
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2);
  if (!tokens.length) return <>{name}</>;
  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join('|')})`, 'giu');
  const parts = name.split(pattern);
  let offset = 0;
  return (
    <>
      {parts.map((part) => {
        const key = `${part}-${offset}`;
        offset += part.length;
        return tokens.some((token) => part.toLowerCase() === token) ? (
          <mark key={key} className="rounded-[2px] bg-accent-soft font-medium text-accent-strong">
            {part}
          </mark>
        ) : (
          <span key={key}>{part}</span>
        );
      })}
    </>
  );
}

function loadRecentSearches(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(RECENT_SEARCH_KEY) ?? '[]');
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string').slice(0, 5)
      : [];
  } catch {
    return [];
  }
}

interface CatalogPanelProps {
  profiles: ProfileMeta[];
  profileId: string;
  catalog: CatalogProfile;
  catalogs: Record<string, CatalogProfile>;
  estimateCount: number;
  estimateTotal: Kopecks;
  estimateNumber: string;
  estimateItems: readonly EstimateLine[];
  onProfileChange: (profileId: string) => void;
  onAdd: (item: CatalogItem, quantity: number) => void;
  onOpenEstimate: () => void;
  onOpenSettings: () => void;
}

export function CatalogPanel({
  profiles,
  profileId,
  catalog,
  catalogs,
  estimateCount,
  estimateTotal,
  estimateNumber,
  estimateItems,
  onProfileChange,
  onAdd,
  onOpenEstimate,
  onOpenSettings,
}: CatalogPanelProps) {
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [recentQueries, setRecentQueries] = useState<string[]>(loadRecentSearches);
  const [filterOpen, setFilterOpen] = useState(false);
  const [pending, setPending] = useState<{ item: CatalogItem; profileName?: string } | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [customUnit, setCustomUnit] = useState('шт');
  const [customQuantity, setCustomQuantity] = useState(1);
  const [customKind, setCustomKind] = useState<'work' | 'material'>('work');
  const [customError, setCustomError] = useState<string | null>(null);
  const queryRef = useRef(query);

  useEffect(() => {
    queryRef.current = query;
  }, [query]);

  /**
   * Samsung Keyboard иногда не присылает ни compositionupdate, ни input до пробела.
   * Пока поле поиска в фокусе, сверяем его DOM-value с состоянием — это работает
   * независимо от того, каким путём IME обновляет текст.
   */
  useEffect(() => {
    const syncFromFocusedInput = () => {
      const active = document.activeElement;
      if (!(active instanceof HTMLInputElement)) return;
      if (active.getAttribute('aria-label') !== 'Поиск по каталогу') return;
      const next = active.value;
      if (next === queryRef.current) return;
      queryRef.current = next;
      setQuery(next);
    };
    const timer = window.setInterval(syncFromFocusedInput, 70);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (categoryId !== 'all' && !catalog.categories.some((category) => category.id === categoryId)) {
      setCategoryId('all');
    }
  }, [catalog.categories, categoryId]);

  const rememberQuery = (value: string) => {
    const trimmed = value.trim();
    if (trimmed.length < 2) return;
    setRecentQueries((previous) => {
      const next = [trimmed, ...previous.filter((item) => item !== trimmed)].slice(0, 5);
      try {
        localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(next));
      } catch {
        // Локальное хранилище может быть недоступно в приватном режиме.
      }
      return next;
    });
  };

  const results = useMemo(
    () =>
      searchCatalogItems(
        catalog.items,
        query,
        categoryId === 'all' ? undefined : categoryId,
        catalog.synonyms,
      ),
    [catalog.items, catalog.synonyms, categoryId, query],
  );

  const crossResults = useMemo<SearchItem[]>(() => {
    if (!query.trim() || categoryId !== 'all' || results.length >= 5) return [];
    const found: SearchItem[] = [];
    for (const profile of profiles) {
      if (profile.id === profileId) continue;
      const other = catalogs[profile.id];
      if (!other) continue;
      for (const item of searchCatalogItems(other.items, query, undefined, other.synonyms).slice(0, 20)) {
        found.push({ ...item, profileName: profile.name });
      }
    }
    return found.slice(0, 40);
  }, [catalogs, categoryId, profileId, profiles, query, results.length]);

  const quantityById = useMemo(() => {
    const map = new Map<string, number>();
    for (const line of estimateItems) {
      if (!line.catalogId) continue;
      map.set(line.catalogId, (map.get(line.catalogId) ?? 0) + line.quantity);
    }
    return map;
  }, [estimateItems]);
  const visibleItems: SearchItem[] = [...results, ...crossResults];
  const suggestionKey = `${profileId}|${categoryId}|${query}`;
  const isSuggesting = Boolean(query.trim()) && expandedKey !== suggestionKey;
  const displayedItems = isSuggesting ? visibleItems.slice(0, 6) : visibleItems;

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of catalog.items) counts.set(item.categoryId, (counts.get(item.categoryId) ?? 0) + 1);
    return counts;
  }, [catalog.items]);

  const openItem = (item: CatalogItem, profileName?: string) => {
    setPending({ item, ...(profileName ? { profileName } : {}) });
    setQuantity(1);
  };

  const confirmAdd = () => {
    if (!pending) return;
    onAdd(pending.item, quantity);
    rememberQuery(query);
    toast.success('Добавлено', { description: shortToastName(pending.item.name) });
    setPending(null);
  };

  const addCustom = () => {
    setCustomError(null);
    const name = customName.trim();
    if (!name) {
      setCustomError('Укажите название позиции.');
      return;
    }
    const amount = Number(customPrice.replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(amount) || amount < 0) {
      setCustomError('Укажите цену числом.');
      return;
    }
    try {
      onAdd(
        {
          id: createId('custom'),
          name,
          category: 'Своя позиция',
          categoryId: 'custom',
          unit: customUnit.trim() || 'шт',
          price: rubles(amount),
          kind: customKind,
        },
        customQuantity,
      );
      toast.success('Добавлено', { description: shortToastName(name) });
      setCustomOpen(false);
      setCustomName('');
      setCustomPrice('');
      setCustomUnit('шт');
      setCustomQuantity(1);
      setCustomKind('work');
    } catch {
      setCustomError('Не удалось добавить позицию: проверьте цену.');
    }
  };

  const resetFilters = () => {
    setCategoryId('all');
    setQuery('');
  };

  const renderRow = (item: SearchItem) => {
    const current = quantityById.get(item.id);
    return (
      <button
        key={`${item.profileName ?? 'current'}:${item.id}`}
        type="button"
        onClick={() => openItem(item, item.profileName)}
        className="group relative flex min-h-14 w-full items-center gap-3 px-3 py-1.5 text-left transition hover:bg-sunken/50 active:bg-sunken"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-3 right-3 h-px bg-line"
        />
        <span className="sr-only">Добавить в смету: </span>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-[0.9375rem] font-semibold leading-[1.25rem] text-ink">
            <HighlightedName name={item.name} query={query} />
          </p>
          <p className="truncate text-[0.75rem] leading-4 text-subtle">
            {item.profileName ? `${item.profileName} · ` : ''}
            {item.category} · {item.unit}
          </p>
        </div>
        <span className="shrink-0 font-mono text-[0.875rem] font-medium tabular-nums text-ink">
          {formatMoney(item.price)}
        </span>
        {current ? (
          <span className="grid h-7 min-w-7 shrink-0 place-items-center rounded-full bg-accent-soft px-1.5 font-mono text-[0.75rem] font-semibold text-accent-strong">
            {current}
          </span>
        ) : null}
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-control border border-line bg-raised text-ink transition group-hover:border-line-strong">
          <Plus className="h-4 w-4" />
        </span>
      </button>
    );
  };

  const list = (
    <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
      {visibleItems.length === 0 ? (
        <div className="p-4">
          <EmptyState
            icon={<Search className="h-5 w-5" />}
            title="Ничего не найдено"
            description="Измените запрос или раздел. Можно добавить свою позицию — она сохранится в смете."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="secondary" onClick={resetFilters}>
                  Сбросить фильтры
                </Button>
                <Button onClick={() => setCustomOpen(true)}>+ Своя позиция</Button>
              </div>
            }
          />
        </div>
      ) : (
        <>
          {displayedItems.map(renderRow)}
          {isSuggesting && visibleItems.length > displayedItems.length ? (
            <div className="p-3">
              <button
                type="button"
                onClick={() => {
                  setExpandedKey(suggestionKey);
                  rememberQuery(query);
                }}
                className="flex h-11 w-full items-center justify-center gap-1 rounded-control border border-line bg-surface text-[0.8125rem] font-semibold text-accent-strong"
              >
                Показать все {visibleItems.length}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );

  const categories = (
    <>
      <button
        type="button"
        aria-pressed={categoryId === 'all'}
        onClick={() => setCategoryId('all')}
        className={`min-h-11 shrink-0 rounded-full border px-3.5 text-[0.875rem] ${
          categoryId === 'all'
            ? 'border-accent/30 bg-accent-soft font-semibold text-accent-strong'
            : 'border-line bg-surface font-medium text-muted'
        }`}
      >
        Все
      </button>
      {catalog.categories.map((category) => (
        <button
          key={category.id}
          type="button"
          aria-pressed={categoryId === category.id}
          onClick={() => setCategoryId(category.id)}
          className={`min-h-11 shrink-0 rounded-full border px-3.5 text-[0.875rem] ${
            categoryId === category.id
              ? 'border-accent/30 bg-accent-soft font-semibold text-accent-strong'
              : 'border-line bg-surface font-medium text-muted'
          }`}
        >
          {category.name}
        </button>
      ))}
    </>
  );

  return (
    <div className="relative flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-canvas">
      <h1 className="sr-only">СметаПро — каталог работ и материалов</h1>
      {/* Мобильный поиск-first */}
      <div className="safe-top flex min-h-0 min-w-0 flex-1 flex-col lg:hidden">
        <div className="min-w-0 shrink-0 border-b border-line px-3 pb-1 pt-2">
          <div className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onInput={(event) => setQuery(event.currentTarget.value)}
                onCompositionUpdate={(event) => setQuery(event.currentTarget.value)}
                onCompositionEnd={(event) => setQuery(event.currentTarget.value)}
                onKeyUp={(event) => setQuery(event.currentTarget.value)}
                onBeforeInput={(event) => {
                  const input = event.currentTarget;
                  window.requestAnimationFrame(() => {
                    if (input.value !== queryRef.current) {
                      queryRef.current = input.value;
                      setQuery(input.value);
                    }
                  });
                }}
                placeholder="Труба, розетка…"
                aria-label="Поиск по каталогу"
                enterKeyHint="search"
                autoComplete="off"
                className="h-12 w-full rounded-control border border-line bg-raised pl-9 pr-9 text-base text-ink placeholder:text-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 [&::-webkit-search-cancel-button]:hidden"
              />
              {query ? (
                <button
                  type="button"
                  aria-label="Очистить поиск"
                  onClick={() => setQuery('')}
                  className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-subtle"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>
            <IconButton label="Фильтры и профиль" onClick={() => setFilterOpen(true)}>
              <SlidersHorizontal className="h-5 w-5" />
            </IconButton>
          </div>
          <div className="flex items-center justify-between gap-2 pb-1 pt-1">
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className="flex min-w-0 items-center gap-1.5 text-left"
            >
              <span className="text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-subtle">
                Каталог
              </span>
              <span className="truncate text-[0.8125rem] font-semibold text-ink">{catalog.name}</span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-subtle" />
            </button>
            <span className="shrink-0 text-[0.6875rem] text-subtle">{visibleItems.length} поз.</span>
          </div>
          <div className="relative -mx-1 min-w-0">
            <div className="flex gap-1.5 overflow-x-auto px-1 pb-1 pr-8 pt-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {categories}
            </div>
            <div className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-canvas to-transparent" />
          </div>
          {!query.trim() && recentQueries.length ? (
            <div className="flex h-8 items-center gap-1.5 overflow-x-auto">
              <span className="shrink-0 text-[0.6875rem] text-subtle">Недавние:</span>
              {recentQueries.map((recent) => (
                <button
                  key={recent}
                  type="button"
                  onClick={() => setQuery(recent)}
                  className="shrink-0 rounded-full border border-line bg-surface px-2.5 py-0.5 text-[0.6875rem] text-muted"
                >
                  {recent}
                </button>
              ))}
            </div>
          ) : null}
          <div className="flex h-7 items-center text-[0.6875rem] text-subtle">
            <span>
              {isSuggesting ? `Подсказки · ${visibleItems.length}` : `Найдено ${visibleItems.length}`}
            </span>
          </div>
        </div>
        {list}
        {estimateCount > 0 ? (
          <div
            className="shrink-0 px-3 pt-1"
            style={{
              paddingBottom:
                'calc(max(env(safe-area-inset-bottom, 0px), var(--safe-area-inset-bottom, 0px)) + 12px)',
            }}
          >
            <button
              type="button"
              onClick={onOpenEstimate}
              className="flex h-12 w-full items-center gap-2 rounded-full border border-line bg-surface px-4 shadow-pop"
            >
              <span className="min-w-0 truncate text-[0.75rem] text-muted max-[359px]:hidden">
                Смета · {estimateCount} поз.
              </span>
              <span className="ml-auto shrink-0 whitespace-nowrap font-mono text-[clamp(0.8125rem,4vw,0.9375rem)] font-semibold tabular-nums text-ink">
                {formatMoney(estimateTotal)}
              </span>
              <ChevronUp className="h-4 w-4 text-subtle" />
            </button>
          </div>
        ) : null}
      </div>

      {/* Десктоп: поиск и разделы слева, список на всю ширину */}
      <div className="hidden h-full min-h-0 lg:flex">
        <aside className="flex w-72 shrink-0 flex-col border-r border-line bg-surface/40">
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="h-8 w-8" />
            <span className="text-[0.9375rem] font-bold text-ink">СметаПро</span>
          </div>
          <div className="space-y-2 border-b border-line p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onInput={(event) => setQuery(event.currentTarget.value)}
                onCompositionUpdate={(event) => setQuery(event.currentTarget.value)}
                onCompositionEnd={(event) => setQuery(event.currentTarget.value)}
                onKeyUp={(event) => setQuery(event.currentTarget.value)}
                onBeforeInput={(event) => {
                  const input = event.currentTarget;
                  window.requestAnimationFrame(() => {
                    if (input.value !== queryRef.current) {
                      queryRef.current = input.value;
                      setQuery(input.value);
                    }
                  });
                }}
                placeholder="Поиск"
                aria-label="Поиск по каталогу"
                className="h-11 w-full rounded-control border border-line bg-raised pl-9 pr-3 text-[0.875rem] text-ink placeholder:text-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 [&::-webkit-search-cancel-button]:hidden"
              />
            </div>
            <label className="block">
              <span className="sr-only">Профиль каталога</span>
              <select
                value={profileId}
                onChange={(event) => onProfileChange(event.target.value)}
                className="h-10 w-full rounded-control border border-line bg-raised px-2.5 text-[0.8125rem] font-semibold text-ink focus:border-accent focus:outline-none"
              >
                {profiles.map((profile) => (
                  <option key={profile.id} value={profile.id}>
                    {profile.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-2">
            <p className="px-2 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-subtle">
              Разделы
            </p>
            <button
              type="button"
              onClick={() => setCategoryId('all')}
              className={`flex h-11 w-full items-center justify-between rounded-control px-2 text-[0.8125rem] ${
                categoryId === 'all'
                  ? 'bg-accent-soft font-semibold text-accent-strong'
                  : 'text-muted hover:bg-sunken'
              }`}
            >
              Все разделы <span className="text-[0.625rem]">{catalog.items.length}</span>
            </button>
            {catalog.categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setCategoryId(category.id)}
                className={`flex h-11 w-full items-center justify-between rounded-control px-2 text-left text-[0.8125rem] ${
                  categoryId === category.id
                    ? 'bg-accent-soft font-semibold text-accent-strong'
                    : 'text-muted hover:bg-sunken'
                }`}
              >
                <span className="truncate">{category.name}</span>
                <span className="shrink-0 text-[0.625rem]">{categoryCounts.get(category.id) ?? 0}</span>
              </button>
            ))}
          </div>
          <div className="space-y-2 border-t border-line p-3">
            <Button variant="secondary" className="w-full justify-start" onClick={() => setCustomOpen(true)}>
              <Plus className="h-4 w-4" />
              Своя позиция
            </Button>
            <button
              type="button"
              onClick={onOpenEstimate}
              className="w-full rounded-card border border-line bg-surface p-3 text-left shadow-card transition hover:border-line-strong xl:hidden"
            >
              <p className="text-[0.6875rem] text-subtle">Смета № {estimateNumber}</p>
              <p className="mt-0.5 font-mono text-[1.25rem] font-semibold tabular-nums text-ink">
                {formatMoney(estimateTotal)}
              </p>
              <p className="text-[0.6875rem] text-muted">
                {estimateCount ? `${estimateCount} поз.` : 'пусто'}
              </p>
            </button>
            <Button variant="ghost" className="w-full justify-start" onClick={onOpenSettings}>
              <Settings2 className="h-4 w-4" />
              Настройки
            </Button>
          </div>
        </aside>
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-10 shrink-0 items-center gap-3 border-b border-line px-4 text-[0.75rem] text-muted">
            <span>
              {isSuggesting ? `Подсказки · ${visibleItems.length}` : `Найдено ${visibleItems.length}`} ·{' '}
              {catalog.name}
            </span>
            <span className="ml-auto">По релевантности</span>
          </div>
          {list}
        </main>
      </div>

      <Sheet
        open={Boolean(pending)}
        title={pending?.item.name ?? ''}
        description={
          pending ? [pending.profileName, pending.item.category].filter(Boolean).join(' · ') : undefined
        }
        onClose={() => setPending(null)}
        footer={
          pending ? (
            <Button size="lg" className="w-full" onClick={confirmAdd}>
              <Plus className="h-5 w-5" />
              Добавить в смету
            </Button>
          ) : undefined
        }
      >
        {pending ? (
          <div className="space-y-5">
            {pending.item.description ? (
              <p className="text-[0.875rem] leading-6 text-muted">{pending.item.description}</p>
            ) : null}
            <div className="flex items-center justify-between gap-4 rounded-card border border-line bg-raised p-4">
              <div>
                <p className="text-[0.8125rem] text-muted">Цена за {pending.item.unit}</p>
                <p className="font-mono text-xl font-semibold tabular-nums text-ink">
                  {formatMoney(pending.item.price)}
                </p>
              </div>
              <QuantityStepper value={quantity} onChange={setQuantity} />
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[0.9375rem] text-muted">Сумма</span>
              <span className="font-mono text-[1.75rem] font-semibold tabular-nums text-ink">
                {formatMoney(multiplyMoney(pending.item.price, quantity))}
              </span>
            </div>
          </div>
        ) : null}
      </Sheet>

      <Sheet
        open={filterOpen}
        title="Фильтры"
        description="Профиль каталога, раздел и настройки."
        onClose={() => setFilterOpen(false)}
      >
        <div className="space-y-4">
          <div>
            <p className="mb-1.5 text-[0.8125rem] font-semibold text-ink">Профиль</p>
            <div className="grid grid-cols-2 gap-2">
              {profiles.map((profile) => (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => onProfileChange(profile.id)}
                  className={`min-h-11 rounded-control border px-2 text-[0.8125rem] ${
                    profile.id === profileId
                      ? 'border-accent/30 bg-accent-soft font-semibold text-accent-strong'
                      : 'border-line bg-surface text-muted'
                  }`}
                >
                  {profile.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-[0.8125rem] font-semibold text-ink">Раздел</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCategoryId('all')}
                className={`min-h-10 rounded-full border px-3 text-[0.8125rem] ${
                  categoryId === 'all'
                    ? 'border-accent/30 bg-accent-soft font-semibold text-accent-strong'
                    : 'border-line text-muted'
                }`}
              >
                Все
              </button>
              {catalog.categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setCategoryId(category.id)}
                  className={`min-h-10 rounded-full border px-3 text-[0.8125rem] ${
                    categoryId === category.id
                      ? 'border-accent/30 bg-accent-soft font-semibold text-accent-strong'
                      : 'border-line text-muted'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
          <Button
            variant="secondary"
            className="w-full justify-start"
            onClick={() => {
              setFilterOpen(false);
              setCustomOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Своя позиция
          </Button>
          <Button
            variant="secondary"
            className="w-full justify-start"
            onClick={() => {
              setFilterOpen(false);
              onOpenSettings();
            }}
          >
            <Settings2 className="h-4 w-4" />
            Настройки
          </Button>
          <Button variant="ghost" className="w-full justify-start" onClick={resetFilters}>
            Сбросить фильтры
          </Button>
        </div>
      </Sheet>

      <Sheet
        open={customOpen}
        title="Своя позиция"
        description="Работа или материал, которых нет в каталоге."
        onClose={() => setCustomOpen(false)}
        footer={
          <Button size="lg" className="w-full" onClick={addCustom}>
            <Plus className="h-5 w-5" />
            Добавить в смету
          </Button>
        }
      >
        <div className="space-y-4">
          <Field
            label="Название"
            value={customName}
            maxLength={160}
            onChange={(event) => setCustomName(event.target.value)}
            placeholder="Например: демонтаж старой ванны"
            autoFocus
          />
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Цена, ₽"
              inputMode="decimal"
              value={customPrice}
              onChange={(event) => setCustomPrice(event.target.value)}
              placeholder="0,00"
            />
            <Field
              label="Единица"
              value={customUnit}
              maxLength={24}
              onChange={(event) => setCustomUnit(event.target.value)}
              placeholder="шт"
            />
          </div>
          <div>
            <p className="mb-1.5 text-[0.8125rem] font-semibold text-ink">Количество</p>
            <QuantityStepper value={customQuantity} onChange={setCustomQuantity} />
          </div>
          <div>
            <p className="mb-1.5 text-[0.8125rem] font-semibold text-ink">Тип</p>
            <SegmentedControl
              label="Тип позиции"
              options={[
                { value: 'work', label: 'Работа' },
                { value: 'material', label: 'Материал' },
              ]}
              value={customKind}
              onChange={setCustomKind}
            />
          </div>
          {customError ? (
            <p role="alert" className="text-[0.8125rem] font-medium text-danger">
              {customError}
            </p>
          ) : null}
        </div>
      </Sheet>
    </div>
  );
}
