import { ChevronUp, Plus, Search, SlidersHorizontal } from 'lucide-react';

interface Item {
  name: string;
  category: string;
  unit: string;
  price: number;
}

const ITEMS: Item[] = [
  { name: 'Монтаж радиатора (без подводящих сетей)', category: 'Отопление', unit: 'шт', price: 4_000 },
  { name: 'Монтаж дизайн-радиаторов', category: 'Отопление', unit: 'шт', price: 9_000 },
  { name: 'Монтаж радиатора с обвязкой металлом (чугун)', category: 'Отопление', unit: 'шт', price: 6_300 },
  { name: 'Монтаж водяной воздушной завесы', category: 'Отопление', unit: 'шт', price: 7_200 },
  { name: 'Монтаж электрической воздушной завесы', category: 'Отопление', unit: 'шт', price: 4_500 },
  { name: 'Монтаж фанкойла кассетного', category: 'Отопление', unit: 'шт', price: 10_800 },
  { name: 'Монтаж фанкойла канального', category: 'Отопление', unit: 'шт', price: 7_200 },
  { name: 'Монтаж фанкойла настенного', category: 'Отопление', unit: 'шт', price: 7_200 },
  { name: 'Монтаж фанкойла напольного', category: 'Отопление', unit: 'шт', price: 9_000 },
  { name: 'Монтаж фанкойла потолочного', category: 'Отопление', unit: 'шт', price: 11_700 },
];

const money = (value: number): string => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;

interface Theme {
  canvas: string;
  surface: string;
  raised: string;
  ink: string;
  muted: string;
  subtle: string;
  line: string;
  accent: string;
  accentSoft: string;
  accentStrong: string;
  price: string;
}

const SOFT: Theme = {
  canvas: '#16140f',
  surface: '#1c1913',
  raised: '#242017',
  ink: '#e9e2d4',
  muted: '#b0a797',
  subtle: '#91897a',
  line: 'rgba(255,255,255,0.07)',
  accent: '#ff8a50',
  accentSoft: '#2f1e14',
  accentStrong: '#ffb08a',
  price: '#cfc6b6',
};

const AIR: Theme = {
  ...SOFT,
  canvas: '#14120e',
  surface: '#1e1a14',
  raised: '#282219',
  line: 'rgba(255,255,255,0.04)',
};

const WARM: Theme = {
  canvas: '#1b1712',
  surface: '#242017',
  raised: '#2d271d',
  ink: '#ece4d4',
  muted: '#b8ae9d',
  subtle: '#9b9283',
  line: 'rgba(255,255,255,0.08)',
  accent: '#ff8a54',
  accentSoft: '#332116',
  accentStrong: '#ffb793',
  price: '#d6cbb8',
};

function Header({ theme, count = 272 }: { theme: Theme; count?: number }) {
  return (
    <div
      style={{ background: theme.canvas, borderColor: theme.line }}
      className="shrink-0 border-b px-3 pb-1 pt-2"
    >
      <div className="flex items-center gap-2">
        <div
          style={{ background: theme.surface, borderColor: theme.line, color: theme.subtle }}
          className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-[14px] border px-3 text-[15px]"
        >
          <Search className="h-4 w-4 shrink-0" />
          <span className="truncate">Труба, розетка, унитаз</span>
        </div>
        <div
          style={{ background: theme.surface, borderColor: theme.line, color: theme.muted }}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-[14px] border"
        >
          <SlidersHorizontal className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-2 flex gap-1.5 overflow-hidden">
        {['Все', 'Отопление', 'Теплый пол', 'Водоснабжение'].map((label, index) => (
          <span
            key={label}
            style={
              index === 0
                ? { background: theme.accentSoft, borderColor: theme.accent, color: theme.accentStrong }
                : { background: 'transparent', borderColor: theme.line, color: theme.muted }
            }
            className={`shrink-0 rounded-full border px-3 py-1 text-[13px] ${index === 0 ? 'font-semibold' : ''}`}
          >
            {label}
          </span>
        ))}
      </div>
      <div style={{ color: theme.subtle }} className="flex h-7 items-center text-[11px]">
        <span>Найдено {count}</span>
        <span className="ml-auto">Сантехника</span>
      </div>
    </div>
  );
}

function BottomBar({ theme }: { theme: Theme }) {
  return (
    <div
      style={{ background: theme.surface, borderColor: theme.line }}
      className="shrink-0 border-t px-3 py-2"
    >
      <div
        style={{ background: theme.raised, borderColor: theme.line }}
        className="flex h-12 items-center rounded-full border px-4"
      >
        <span style={{ color: theme.muted }} className="text-[12px]">
          Смета · 1 поз.
        </span>
        <span
          style={{ color: theme.ink }}
          className="ml-auto font-mono text-[15px] font-semibold tabular-nums"
        >
          4 000 ₽
        </span>
        <ChevronUp className="ml-1 h-4 w-4" style={{ color: theme.subtle }} />
      </div>
    </div>
  );
}

function PlusButton({ theme }: { theme: Theme }) {
  return (
    <span
      style={{ background: theme.raised, borderColor: theme.line, color: theme.ink }}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border"
    >
      <Plus className="h-4 w-4" />
    </span>
  );
}

function SoftList({ theme, card = false }: { theme: Theme; card?: boolean }) {
  if (card) {
    return (
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-2">
        <div className="space-y-1.5">
          {ITEMS.slice(0, 8).map((item) => (
            <div
              key={item.name}
              style={{ background: theme.surface, borderRadius: 12 }}
              className="flex items-center gap-3 px-3 py-2.5"
            >
              <div className="min-w-0 flex-1">
                <p
                  style={{ color: theme.ink }}
                  className="line-clamp-2 text-[15px] font-medium leading-[19px]"
                >
                  {item.name}
                </p>
                <p style={{ color: theme.subtle }} className="mt-0.5 text-[12px] leading-4">
                  {item.category} · {item.unit}
                </p>
              </div>
              <span style={{ color: theme.price }} className="font-mono text-[14px] tabular-nums">
                {money(item.price)}
              </span>
              <PlusButton theme={theme} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      {ITEMS.map((item) => (
        <div
          key={item.name}
          style={{ borderColor: theme.line }}
          className="flex min-h-[64px] items-center gap-3 border-b px-3 py-2"
        >
          <div className="min-w-0 flex-1">
            <p style={{ color: theme.ink }} className="line-clamp-2 text-[15px] font-medium leading-[19px]">
              {item.name}
            </p>
            <p style={{ color: theme.subtle }} className="mt-0.5 text-[12px] leading-4">
              {item.category} · {item.unit}
            </p>
          </div>
          <span style={{ color: theme.price }} className="font-mono text-[14px] tabular-nums">
            {money(item.price)}
          </span>
          <PlusButton theme={theme} />
        </div>
      ))}
    </div>
  );
}

function GroupedList({ theme }: { theme: Theme }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-3">
      <div className="sticky top-0 z-10 flex h-9 items-center" style={{ background: theme.canvas }}>
        <span
          style={{ color: theme.subtle }}
          className="text-[10px] font-semibold uppercase tracking-[0.12em]"
        >
          Отопление
        </span>
        <span style={{ color: theme.subtle }} className="ml-2 text-[10px]">
          15
        </span>
      </div>
      {ITEMS.slice(0, 9).map((item) => (
        <div key={item.name} className="flex min-h-[56px] items-center gap-3 py-1.5">
          <div className="min-w-0 flex-1">
            <p style={{ color: theme.ink }} className="text-[15px] font-medium leading-[19px]">
              {item.name}
            </p>
            <p style={{ color: theme.subtle }} className="text-[12px] leading-4">
              {item.unit}
            </p>
          </div>
          <span style={{ color: theme.price }} className="font-mono text-[14px] tabular-nums">
            {money(item.price)}
          </span>
          <PlusButton theme={theme} />
        </div>
      ))}
      <div className="flex h-9 items-center" style={{ borderTop: `1px solid ${theme.line}` }}>
        <span
          style={{ color: theme.subtle }}
          className="text-[10px] font-semibold uppercase tracking-[0.12em]"
        >
          Теплый пол
        </span>
        <span style={{ color: theme.subtle }} className="ml-2 text-[10px]">
          17
        </span>
      </div>
    </div>
  );
}

export function ReadabilityOptions({ variant }: { variant: number }) {
  const theme = variant === 2 ? AIR : variant === 4 ? WARM : SOFT;
  return (
    <div className="flex h-dvh flex-col" style={{ background: theme.canvas, color: theme.ink }}>
      <Header theme={theme} />
      {variant === 2 ? <SoftList theme={theme} card /> : null}
      {variant === 3 ? <GroupedList theme={theme} /> : null}
      {variant === 1 || variant === 4 ? <SoftList theme={theme} /> : null}
      <BottomBar theme={theme} />
    </div>
  );
}
