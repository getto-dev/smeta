import { ChevronUp, Plus, Search, SlidersHorizontal } from 'lucide-react';

type Pair = 'a' | 'b' | 'c';
type Mode = 'light' | 'dark';

interface Palette {
  canvas: string;
  surface: string;
  raised: string;
  sunken: string;
  ink: string;
  muted: string;
  subtle: string;
  line: string;
  lineStrong: string;
  accent: string;
  accentInk: string;
  accentSoft: string;
  accentStrong: string;
}

interface ThemePair {
  name: string;
  light: Palette;
  dark: Palette;
}

const PAIRS: Record<Pair, ThemePair> = {
  a: {
    name: 'Бумага / Графит',
    light: {
      canvas: '#F6F1E7',
      surface: '#FCF8F0',
      raised: '#FFFFFF',
      sunken: '#EAE3D5',
      ink: '#1C1A16',
      muted: '#5C574D',
      subtle: '#6F695D',
      line: '#DED7C8',
      lineStrong: '#BDB3A1',
      accent: '#C2410C',
      accentInk: '#FFFFFF',
      accentSoft: '#F9E3D5',
      accentStrong: '#8F2D08',
    },
    dark: {
      canvas: '#171512',
      surface: '#1E1B17',
      raised: '#27231D',
      sunken: '#100F0C',
      ink: '#EDE6D8',
      muted: '#B9B0A0',
      subtle: '#978E7F',
      line: '#2A2620',
      lineStrong: '#4A4439',
      accent: '#FF9A62',
      accentInk: '#241006',
      accentSoft: '#3A2417',
      accentStrong: '#FFC09B',
    },
  },
  b: {
    name: 'Бетон / Сигнал',
    light: {
      canvas: '#F1F2EE',
      surface: '#FAFAF7',
      raised: '#FFFFFF',
      sunken: '#E4E6DF',
      ink: '#171A18',
      muted: '#535A55',
      subtle: '#676E68',
      line: '#D8DBD3',
      lineStrong: '#B7BCB2',
      accent: '#A8480B',
      accentInk: '#FFFFFF',
      accentSoft: '#FBEBD7',
      accentStrong: '#7A3506',
    },
    dark: {
      canvas: '#111513',
      surface: '#171C19',
      raised: '#1F2521',
      sunken: '#0B0E0C',
      ink: '#E7EDE9',
      muted: '#ADB8B1',
      subtle: '#8B968F',
      line: '#242B26',
      lineStrong: '#414B44',
      accent: '#FFC24B',
      accentInk: '#241A03',
      accentSoft: '#3A2C11',
      accentStrong: '#FFD98A',
    },
  },
  c: {
    name: 'Тихий холод / Тихая ночь',
    light: {
      canvas: '#F5F7F8',
      surface: '#FBFCFC',
      raised: '#FFFFFF',
      sunken: '#E9EDEF',
      ink: '#151A1D',
      muted: '#536068',
      subtle: '#65727A',
      line: '#D8E0E4',
      lineStrong: '#B5C1C7',
      accent: '#0F6B78',
      accentInk: '#FFFFFF',
      accentSoft: '#DCF0F2',
      accentStrong: '#0A4A54',
    },
    dark: {
      canvas: '#101619',
      surface: '#161E22',
      raised: '#1E272C',
      sunken: '#0A0F12',
      ink: '#E6EDF0',
      muted: '#AAB7BE',
      subtle: '#88969E',
      line: '#232C31',
      lineStrong: '#3D4A51',
      accent: '#6ED6DF',
      accentInk: '#062327',
      accentSoft: '#143137',
      accentStrong: '#A7F0F4',
    },
  },
};

const ITEMS = [
  { name: 'Монтаж радиатора (без подводящих сетей)', meta: 'Отопление · шт', price: '4 000 ₽' },
  { name: 'Монтаж дизайн-радиаторов', meta: 'Отопление · шт', price: '9 000 ₽' },
  { name: 'Монтаж радиатора с обвязкой металлом (чугун)', meta: 'Отопление · шт', price: '6 300 ₽' },
  { name: 'Монтаж водяной воздушной завесы', meta: 'Отопление · шт', price: '7 200 ₽' },
  { name: 'Монтаж электрической воздушной завесы', meta: 'Отопление · шт', price: '4 500 ₽' },
  { name: 'Монтаж фанкойла кассетного', meta: 'Отопление · шт', price: '10 800 ₽' },
  { name: 'Монтаж фанкойла канального', meta: 'Отопление · шт', price: '7 200 ₽' },
  { name: 'Монтаж фанкойла настенного', meta: 'Отопление · шт', price: '7 200 ₽' },
  { name: 'Монтаж фанкойла напольного', meta: 'Отопление · шт', price: '9 000 ₽' },
];

function SearchRow({ p }: { p: Palette }) {
  return (
    <div className="flex items-center gap-2">
      <div
        style={{ background: p.surface, borderColor: p.line, color: p.subtle }}
        className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-[14px] border px-3 text-[14px]"
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="truncate">Труба, розетка, унитаз</span>
      </div>
      <div
        style={{ background: p.surface, borderColor: p.line, color: p.muted }}
        className="grid h-12 w-12 shrink-0 place-items-center rounded-[14px] border"
      >
        <SlidersHorizontal className="h-5 w-5" />
      </div>
    </div>
  );
}

function Chips({ p }: { p: Palette }) {
  return (
    <div className="mt-2 flex gap-1.5 overflow-hidden">
      {['Все', 'Отопление', 'Теплый пол', 'Водоснабжение'].map((label, index) => (
        <span
          key={label}
          style={
            index === 0
              ? { background: p.accentSoft, borderColor: p.accent, color: p.accentStrong }
              : { background: p.canvas, borderColor: p.line, color: p.muted }
          }
          className={`shrink-0 rounded-full border px-3 py-1 text-[13px] ${index === 0 ? 'font-semibold' : ''}`}
        >
          {label}
        </span>
      ))}
    </div>
  );
}

function ItemRow({ p, item, badge }: { p: Palette; item: (typeof ITEMS)[number]; badge: string | null }) {
  return (
    <div className="relative flex min-h-[64px] items-center gap-3 px-3 py-2">
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-3 right-3"
        style={{ height: 1, background: p.line }}
      />
      <div className="min-w-0 flex-1">
        <p style={{ color: p.ink }} className="line-clamp-2 text-[15px] font-medium leading-[19px]">
          {item.name}
        </p>
        <p style={{ color: p.subtle }} className="mt-0.5 text-[12px] leading-4">
          {item.meta}
        </p>
      </div>
      {badge ? (
        <span
          style={{ background: p.accentSoft, color: p.accentStrong }}
          className="grid h-7 min-w-7 shrink-0 place-items-center rounded-full px-1.5 font-mono text-[12px] font-semibold"
        >
          {badge}
        </span>
      ) : null}
      <span style={{ color: p.ink }} className="shrink-0 font-mono text-[14px] tabular-nums">
        {item.price}
      </span>
      <span
        style={{ background: p.surface, borderColor: p.lineStrong, color: p.ink }}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border"
      >
        <Plus className="h-4 w-4" />
      </span>
    </div>
  );
}

function Phone({ p, pair }: { p: Palette; pair: Pair }) {
  const badge = pair === 'a' ? '1' : pair === 'b' ? '2' : null;
  return (
    <div className="flex h-dvh flex-col" style={{ background: p.canvas, color: p.ink }}>
      <div className="shrink-0 px-3 pb-1 pt-2">
        <SearchRow p={p} />
        <Chips p={p} />
        <div className="flex h-7 items-center text-[11px]" style={{ color: p.subtle }}>
          <span>Найдено 272</span>
          <span className="ml-auto">Сантехника</span>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {ITEMS.map((item, index) => (
          <ItemRow key={item.name} p={p} item={item} badge={index === 0 ? badge : null} />
        ))}
      </div>
      <div style={{ background: p.surface, borderColor: p.line }} className="shrink-0 border-t px-3 py-2">
        <div
          style={{ background: p.raised, borderColor: p.line }}
          className="flex h-12 items-center rounded-full border px-4"
        >
          <span style={{ color: p.muted }} className="text-[12px]">
            Смета · 1 поз.
          </span>
          <span style={{ color: p.ink }} className="ml-auto font-mono text-[15px] font-semibold tabular-nums">
            4 000 ₽
          </span>
          <ChevronUp className="ml-1 h-4 w-4" style={{ color: p.subtle }} />
        </div>
      </div>
    </div>
  );
}

export function ThemeOptions({ pair, mode }: { pair: string; mode: Mode }) {
  const key = (['a', 'b', 'c'].includes(pair) ? pair : 'a') as Pair;
  const p = PAIRS[key][mode];
  return <Phone p={p} pair={key} />;
}
