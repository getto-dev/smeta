import { describe, expect, it } from 'vitest';
import type { CatalogItem } from './catalog';
import { kopecks } from './money';
import { searchCatalogItems } from './search';

const items: CatalogItem[] = [
  {
    id: 'pipe32',
    name: 'Труба Ø32-Ø40 (PPR) с фиксацией по полу',
    category: 'Прокладка труб',
    categoryId: 'pipes',
    unit: 'м.п.',
    price: kopecks(45_000),
    kind: 'work',
  },
  {
    id: 'socket',
    name: 'Розетка двойная с заземлением',
    category: 'Электрика',
    categoryId: 'electric',
    unit: 'шт',
    price: kopecks(35_000),
    kind: 'material',
  },
  {
    id: 'toilet',
    name: 'Установка унитаза',
    category: 'Сантехника',
    categoryId: 'plumbing',
    unit: 'шт',
    price: kopecks(360_000),
    kind: 'work',
  },
];

describe('searchCatalogItems', () => {
  it('находит трубу по короткому префиксу «тру 32»', () => {
    expect(searchCatalogItems(items, 'тру 32').map((item) => item.id)).toEqual(['pipe32']);
  });

  it('находит трубу по транслиту «truba 32»', () => {
    expect(searchCatalogItems(items, 'truba 32').map((item) => item.id)).toEqual(['pipe32']);
  });

  it('не подмешивает лишнее к короткому префиксу', () => {
    expect(searchCatalogItems(items, 'тру 32').some((item) => item.id === 'socket')).toBe(false);
  });
});
