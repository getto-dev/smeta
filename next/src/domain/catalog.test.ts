import { describe, expect, it } from 'vitest';
import { parseCatalogIndex, parseManifest, parseProfileCatalog } from './catalog';

const manifest = {
  id: 'plumbing',
  name: 'Сантехника',
  description: 'Вода',
  icon: 'Wrench',
  color: 'sky',
  version: '1.0.0',
  itemCount: 2,
};

const categories = {
  categories: [
    { id: 'water', name: 'Водоснабжение' },
    { id: 'heating', name: 'Отопление' },
  ],
};

const catalog = {
  items: [
    {
      id: 'water_1',
      name: 'Труба',
      description: 'ППР',
      unit: 'м.п.',
      priceKopecks: 25000,
      categoryId: 'water',
      type: 'material',
    },
    {
      id: 'heat_1',
      name: 'Монтаж радиатора',
      unit: 'шт',
      priceKopecks: 400000,
      categoryId: 'heating',
      type: 'service',
    },
  ],
};

describe('catalog parsing', () => {
  it('читает индекс и манифест', () => {
    const index = parseCatalogIndex({
      dataVersion: '1.1.0',
      profiles: [{ id: 'plumbing', manifest: 'profiles/plumbing/manifest.json' }],
    });
    expect(index.dataVersion).toBe('1.1.0');
    expect(parseManifest(manifest).name).toBe('Сантехника');
  });

  it('превращает service в работу, material — в материал', () => {
    const profile = parseProfileCatalog(parseManifest(manifest), catalog, categories);
    expect(profile.items).toHaveLength(2);
    expect(profile.items[0]?.kind).toBe('material');
    expect(profile.items[1]?.kind).toBe('work');
    expect(profile.items[1]?.category).toBe('Отопление');
    expect(profile.items[0]?.price).toBe(25000);
  });

  it('подхватывает синонимы профиля', () => {
    const profile = parseProfileCatalog(parseManifest(manifest), catalog, categories, {
      groups: [['труба', 'трубопровод']],
    });
    expect(profile.synonyms).toEqual([['труба', 'трубопровод']]);
  });

  it('падает на неизвестной категории, а не молча теряет позицию', () => {
    expect(() => parseProfileCatalog(parseManifest(manifest), catalog, { categories: [] })).toThrow(
      /Unknown category/,
    );
  });

  it('отклоняет отрицательную цену', () => {
    expect(() =>
      parseProfileCatalog(
        parseManifest(manifest),
        {
          items: [{ ...catalog.items[0], priceKopecks: -1 }],
        },
        categories,
      ),
    ).toThrow();
  });
});
