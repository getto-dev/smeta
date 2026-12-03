import type { CatalogItem } from './catalog';

const STOP_WORDS = new Set([
  'с',
  'в',
  'на',
  'по',
  'и',
  'к',
  'о',
  'у',
  'за',
  'из',
  'от',
  'до',
  'для',
  'без',
  'под',
  'над',
  'при',
  'через',
  'а',
  'но',
  'или',
  'не',
  'же',
  'бы',
  'ли',
  'уже',
  'ещё',
  'так',
  'как',
  'что',
  'это',
  'то',
  'все',
  'про',
]);

const SUFFIXES = [
  'ого',
  'ому',
  'ыми',
  'ими',
  'остью',
  'ость',
  'ости',
  'ами',
  'ями',
  'ая',
  'ее',
  'ие',
  'ий',
  'им',
  'их',
  'ую',
  'юю',
  'ое',
  'ые',
  'ый',
  'ым',
  'ов',
  'ев',
  'ей',
  'ой',
  'ам',
  'ям',
  'ах',
  'ях',
  'ом',
  'ем',
  'а',
  'я',
  'е',
  'и',
  'о',
  'у',
  'ы',
  'ю',
  'ь',
];

/** Universal Russian construction synonyms and slang terms */
export const GLOBAL_CONSTRUCTION_SYNONYMS: string[][] = [
  ['унитаз', 'инсталляция', 'чаша', 'компакт', 'горшок'],
  ['смеситель', 'кран-смеситель', 'гусак', 'смесак'],
  ['кран', 'вентиль', 'шаровой кран', 'задвижка'],
  ['раковина', 'умывальник', 'рукомойник', 'мойка'],
  ['ванна', 'ванная'],
  ['душ', 'душевая', 'трап', 'лейка', 'тропический душ'],
  ['радиатор', 'батарея', 'отопитель'],
  ['полотенцесушитель', 'полотенчик', 'сушило', 'лесенка'],
  ['труба', 'трубопровод', 'магистраль', 'стояк'],
  ['канализация', 'канализационная линия', 'слив', 'фанина', 'фановая'],
  ['коллектор', 'гребенка', 'распределитель', 'гидрострелка'],
  ['котел', 'котельное', 'бойлер', 'водонагреватель', 'водогрей', 'титан'],
  ['теплый пол', 'контур', 'водяной пол', 'электропол'],
  ['фильтр', 'водоочистка', 'грязевик', 'осмос', 'колба'],
  ['насос', 'насосная станция', 'циркуляционник', 'сололифт', 'дренажник'],
  ['розетка', 'розеточный блок', 'евророзетка'],
  ['выключатель', 'переключатель', 'проходной', 'клавишник'],
  ['кабель', 'провод', 'ввг', 'ввгнг', 'нюм', 'сип', 'пвс'],
  ['гофра', 'гофротруба', 'пнд', 'металлорукав', 'кабель-канал'],
  ['щит', 'электрощит', 'распределительный щит', 'щиток', 'бокс', 'вру'],
  ['автомат', 'автоматический выключатель', 'диф', 'дифавтомат', 'узо'],
  ['подрозетник', 'подрозетники', 'коробка', 'коронка'],
  ['светильник', 'лампа', 'осветительный прибор', 'спот', 'люстра', 'бра'],
  ['светодиодная лента', 'лента', 'подсветка', 'лед', 'led', 'профиль'],
  ['счетчик', 'электросчетчик', 'учет', 'меркурий'],
  ['заземление', 'контур заземления', 'земля'],
  ['монтаж', 'установка', 'подключение', 'навес', 'устройство'],
  ['демонтаж', 'снятие', 'разборка', 'снос'],
  ['замена', 'демонтаж и монтаж', 'переустановка'],
  ['штроба', 'штробление', 'резка', 'штроборез', 'паз'],
  ['отверстие', 'сверление', 'бурение', 'коронка', 'проходка'],
  ['стяжка', 'наливной пол', 'ровнитель'],
  ['штукатурка', 'шпатлевка', 'малярка', 'грунтовка'],
];

export const stem = (word: string): string => {
  let result = word.toLowerCase();
  for (const suffix of SUFFIXES) {
    if (result.endsWith(suffix) && result.length - suffix.length >= 3) {
      result = result.slice(0, -suffix.length);
      break;
    }
  }
  return result;
};

export const tokenizeQuery = (query: string): string[] => {
  return (
    query
      .toLowerCase()
      .replace(/[–—−]/g, '-')
      .replace(/[øØ№]/g, ' ')
      // Дефисы и пунктуация — разделители: «кран-смеситель» = два токена,
      // «Труба 32-63» = «труба», «32», «63».
      .split(/[^\p{L}\p{N}]+/u)
      .filter(Boolean)
      .filter((word) => !STOP_WORDS.has(word))
      .map((word) =>
        /^(?:\d+(?:[.,]\d+)?)(?:[xх×]\d+(?:[.,]\d+)?)*$/.test(word) ? word.replace(',', '.') : stem(word),
      )
      .filter((word) => word.length >= 2)
  );
};

const normalizePhrase = (phrase: string): string => tokenizeQuery(phrase).join(' ');

export const levenshtein = (a: string, b: string): number => {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 1) return 2;
  const previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        (current[j - 1] ?? 0) + 1,
        (previous[j] ?? 0) + 1,
        (previous[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    for (let k = 0; k <= b.length; k++) previous[k] = current[k] ?? 0;
  }
  return previous[b.length] ?? 2;
};

const isNumericToken = (token: string) => /^\d+(?:[.]\d+)?(?:[xх×]\d+(?:[.]\d+)?)*$/.test(token);

/** «20» должно находить «20х20» и «32» — «32-63». */
const numericTokenMatches = (textToken: string, queryToken: string): boolean => {
  if (textToken === queryToken) return true;
  if (!isNumericToken(textToken) && !/\d/.test(textToken)) return false;
  return textToken
    .split(/[xх×\-/]+/)
    .filter(Boolean)
    .includes(queryToken);
};

const MIN_PARTIAL_LENGTH = 3;

/**
 * Частичное совпадение — только по началу слова: «кранов» ↔ «кран»,
 * «трубопровод» ↔ «труба». Произвольная подстрока давала ложные попадания
 * («провод» ↔ «вод»).
 */
const isPartialTokenMatch = (textToken: string, queryToken: string): boolean => {
  if (textToken.length < MIN_PARTIAL_LENGTH || queryToken.length < MIN_PARTIAL_LENGTH) return false;
  return textToken.startsWith(queryToken) || queryToken.startsWith(textToken);
};

/** Опечатка считается опечаткой, только если совпадают первые три буквы. */
const isLikelyTypo = (a: string, b: string): boolean =>
  a.length >= 5 && b.length >= 5 && a.slice(0, 3) === b.slice(0, 3) && levenshtein(a, b) <= 1;

type MatchType = 'exact' | 'partial' | 'typo' | 'none';

const tokenMatch = (textTokens: string[], queryToken: string, allowTypo = true): MatchType => {
  if (isNumericToken(queryToken)) {
    return textTokens.some((token) => numericTokenMatches(token, queryToken)) ? 'exact' : 'none';
  }
  if (textTokens.some((token) => token === queryToken)) return 'exact';
  if (textTokens.some((token) => isPartialTokenMatch(token, queryToken))) return 'partial';
  if (allowTypo && textTokens.some((token) => isLikelyTypo(token, queryToken))) return 'typo';
  return 'none';
};

interface SynonymConcept {
  id: number;
  terms: string[];
  tokens: string[];
}

export const buildSynonymIndex = (additionalGroups?: string[][]) => {
  const allGroups = [...GLOBAL_CONSTRUCTION_SYNONYMS, ...(additionalGroups || [])];
  const tokenToConcepts = new Map<string, number[]>();
  const concepts: SynonymConcept[] = [];
  allGroups.forEach((group, id) => {
    const terms = group.map(normalizePhrase).filter(Boolean);
    const tokens = [...new Set(terms.flatMap((term) => term.split(' ')))];
    if (!tokens.length) return;
    concepts.push({ id, terms, tokens });
    for (const token of tokens) tokenToConcepts.set(token, [...(tokenToConcepts.get(token) ?? []), id]);
  });
  return { tokenToConcepts, concepts };
};

interface SearchDocument {
  nameTokens: string[];
  descriptionTokens: string[];
  categoryTokens: string[];
  allTokens: string[];
}

const SEARCH_DOCUMENT_CACHE = new WeakMap<object, SearchDocument>();

const getSearchDocument = (item: CatalogItem): SearchDocument => {
  const cached = SEARCH_DOCUMENT_CACHE.get(item);
  if (cached) return cached;
  const nameTokens = tokenizeQuery(item.name);
  const descriptionTokens = tokenizeQuery(item.description || '');
  const categoryTokens = tokenizeQuery(item.category || '');
  const document = {
    nameTokens,
    descriptionTokens,
    categoryTokens,
    allTokens: [...nameTokens, ...descriptionTokens, ...categoryTokens],
  };
  SEARCH_DOCUMENT_CACHE.set(item, document);
  return document;
};

const conceptForToken = (token: string, index: ReturnType<typeof buildSynonymIndex>) => {
  const direct = index.tokenToConcepts.get(token);
  if (direct?.length) {
    // Токен может входить в несколько групп как часть словосочетания
    // («кран» в «кран-смеситель» и в «кран»). Предпочитаем группу,
    // где он является самостоятельным термином.
    const exact = direct.find((id) =>
      index.concepts.find((concept) => concept.id === id)?.terms.includes(token),
    );
    return exact ?? direct[0];
  }
  if (token.length < 5) return undefined;
  return index.concepts.find((concept) => concept.tokens.some((candidate) => isLikelyTypo(candidate, token)))
    ?.id;
};

const conceptMatches = (textTokens: string[], concept: SynonymConcept): boolean => {
  // Синонимы сверяем строго: опечатки внутри концепта давали «кафель» → «кабель».
  return concept.terms.some((term) =>
    term.split(' ').every((token) => tokenMatch(textTokens, token, false) !== 'none'),
  );
};

interface SearchContext {
  queryTokens: string[];
  conceptByQueryToken: Map<string, number | undefined>;
  conceptsById: Map<number, SynonymConcept>;
}

const scoreItem = (item: CatalogItem, context: SearchContext): number => {
  const { queryTokens, conceptByQueryToken, conceptsById } = context;
  if (!queryTokens.length) return 1;
  const { nameTokens, descriptionTokens, categoryTokens, allTokens } = getSearchDocument(item);
  const concepts = new Set<number>();
  const requiredTokens = queryTokens.filter((token) => {
    const conceptId = conceptByQueryToken.get(token);
    if (conceptId !== undefined) {
      concepts.add(conceptId);
      return false;
    }
    return true;
  });
  if (!requiredTokens.every((token) => tokenMatch(allTokens, token) !== 'none')) return 0;
  const allConceptsMatch = [...concepts].every((id) => {
    const concept = conceptsById.get(id);
    return concept ? conceptMatches(allTokens, concept) : false;
  });
  if (!allConceptsMatch) return 0;
  return queryTokens.reduce((total, token) => {
    const nameMatch = tokenMatch(nameTokens, token);
    const descMatch = tokenMatch(descriptionTokens, token);
    const catMatch = tokenMatch(categoryTokens, token);
    if (nameTokens.includes(token)) return total + (isNumericToken(token) ? 60 : 40);
    if (nameMatch === 'exact') return total + 50;
    if (nameMatch === 'partial') return total + (nameTokens[0]?.startsWith(token) ? 35 : 25);
    if (nameMatch === 'typo') return total + 18;
    if (descMatch === 'exact') return total + 20;
    if (descMatch === 'partial') return total + 12;
    if (catMatch === 'exact' || catMatch === 'partial') return total + 15;
    return total + 5;
  }, 0);
};

const LATIN_LAYOUT: Record<string, string> = {
  q: 'й',
  w: 'ц',
  e: 'у',
  r: 'к',
  t: 'е',
  y: 'н',
  u: 'г',
  i: 'ш',
  o: 'щ',
  p: 'з',
  a: 'ф',
  s: 'ы',
  d: 'в',
  f: 'а',
  g: 'п',
  h: 'р',
  j: 'о',
  k: 'л',
  l: 'д',
  z: 'я',
  x: 'ч',
  c: 'с',
  v: 'м',
  b: 'и',
  n: 'т',
  m: 'ь',
};

const TRANSLIT_PAIRS: Array<[string, string]> = [
  ['shch', 'щ'],
  ['sch', 'щ'],
  ['yo', 'ё'],
  ['zh', 'ж'],
  ['kh', 'х'],
  ['ts', 'ц'],
  ['ch', 'ч'],
  ['sh', 'ш'],
  ['yu', 'ю'],
  ['ya', 'я'],
  ['a', 'а'],
  ['b', 'б'],
  ['v', 'в'],
  ['g', 'г'],
  ['d', 'д'],
  ['e', 'е'],
  ['z', 'з'],
  ['i', 'и'],
  ['y', 'ы'],
  ['k', 'к'],
  ['l', 'л'],
  ['m', 'м'],
  ['n', 'н'],
  ['o', 'о'],
  ['p', 'п'],
  ['r', 'р'],
  ['s', 'с'],
  ['t', 'т'],
  ['u', 'у'],
  ['f', 'ф'],
  ['h', 'х'],
  ['j', 'дж'],
  ['c', 'к'],
  ['q', 'к'],
  ['w', 'в'],
  ['x', 'кс'],
];

const layoutToCyrillic = (text: string): string =>
  [...text].map((character) => LATIN_LAYOUT[character.toLowerCase()] ?? character).join('');

const transliterateToCyrillic = (text: string): string => {
  const lower = text.toLowerCase();
  let result = '';
  let index = 0;
  while (index < lower.length) {
    const pair = TRANSLIT_PAIRS.find(([latin]) => lower.startsWith(latin, index));
    if (pair) {
      result += pair[1];
      index += pair[0].length;
    } else {
      result += lower[index];
      index += 1;
    }
  }
  return result;
};

const queryCandidates = (query: string): string[] => {
  const candidates = [query];
  if (/[a-z]/i.test(query)) {
    candidates.push(layoutToCyrillic(query), transliterateToCyrillic(query));
  }
  return [...new Set(candidates.map((candidate) => candidate.trim()).filter(Boolean))];
};

const searchOne = (
  items: CatalogItem[],
  query: string,
  synonymIndex: ReturnType<typeof buildSynonymIndex>,
): CatalogItem[] => {
  const queryTokens = tokenizeQuery(query);
  if (!queryTokens.length) return [];
  const conceptByQueryToken = new Map<string, number | undefined>();
  for (const token of queryTokens) conceptByQueryToken.set(token, conceptForToken(token, synonymIndex));
  const conceptsById = new Map(synonymIndex.concepts.map((concept) => [concept.id, concept]));
  const context: SearchContext = { queryTokens, conceptByQueryToken, conceptsById };
  return items
    .map((item) => ({ item, score: scoreItem(item, context) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
};

export const searchCatalogItems = (
  catalog: CatalogItem[],
  query: string,
  selectedCategoryId?: string,
  customSynonyms?: string[][],
): CatalogItem[] => {
  const trimmed = query.trim();
  const filteredByCategory = selectedCategoryId
    ? catalog.filter((it) => it.categoryId === selectedCategoryId)
    : catalog;
  if (!trimmed) return filteredByCategory;
  const synonymIndex = buildSynonymIndex(customSynonyms);
  let best: CatalogItem[] = [];
  for (const candidate of queryCandidates(trimmed)) {
    const found = searchOne(filteredByCategory, candidate, synonymIndex);
    if (found.length > best.length) best = found;
  }
  return best;
};
