import { z } from 'zod';
import type { LineKind } from './estimate';
import type { Kopecks } from './money';
import { kopecks } from './money';

export interface CatalogCategory {
  readonly id: string;
  readonly name: string;
}

export interface CatalogItem {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly category: string;
  readonly categoryId: string;
  readonly unit: string;
  readonly price: Kopecks;
  readonly kind: LineKind;
  readonly code?: string;
}

export interface ProfileMeta {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly icon: string;
  readonly color: string;
  readonly itemCount: number;
  readonly version: string;
}

export interface CatalogProfile {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly icon: string;
  readonly color: string;
  readonly version: string;
  readonly categories: CatalogCategory[];
  readonly items: CatalogItem[];
  readonly synonyms?: string[][];
}

export interface CatalogSnapshot {
  readonly dataVersion: string;
  readonly profiles: ProfileMeta[];
  readonly catalogs: Record<string, CatalogProfile>;
  readonly source: 'bundled' | 'downloaded';
  readonly builtAt: string;
}

const indexSchema = z.object({
  schemaVersion: z.number().optional(),
  dataVersion: z.string().min(1),
  profiles: z.array(z.object({ id: z.string().min(1), manifest: z.string().min(1) })),
});

const manifestSchema = z.object({
  schemaVersion: z.number().optional(),
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().default(''),
  icon: z.string().default('FileText'),
  color: z.string().default('amber'),
  version: z.string().default('1.0.0'),
  itemCount: z.number().int().nonnegative().default(0),
  files: z
    .object({
      catalog: z.string().default('catalog.json'),
      categories: z.string().default('categories.json'),
      synonyms: z.string().optional(),
    })
    .default({ catalog: 'catalog.json', categories: 'categories.json' }),
});

const categoriesSchema = z.object({
  categories: z.array(z.object({ id: z.string().min(1), name: z.string().min(1) })),
});

const catalogSchema = z.object({
  items: z.array(
    z.object({
      id: z.string().min(1),
      name: z.string().min(1),
      description: z.string().optional(),
      unit: z.string().min(1),
      priceKopecks: z.number().int().nonnegative(),
      categoryId: z.string().min(1),
      type: z.string().optional(),
      code: z.string().optional(),
    }),
  ),
});

const synonymsSchema = z.object({
  groups: z.array(z.array(z.string().min(1))).optional(),
  synonyms: z.array(z.array(z.string().min(1))).optional(),
});

export type Manifest = z.infer<typeof manifestSchema>;
export type CatalogIndex = z.infer<typeof indexSchema>;

export function parseCatalogIndex(input: unknown): CatalogIndex {
  return indexSchema.parse(input);
}

export function parseManifest(input: unknown): Manifest {
  return manifestSchema.parse(input);
}

export function parseProfileCatalog(
  manifest: Manifest,
  rawCatalog: unknown,
  rawCategories: unknown,
  rawSynonyms?: unknown,
): CatalogProfile {
  const categories = categoriesSchema.parse(rawCategories).categories;
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const items = catalogSchema.parse(rawCatalog).items.map((item) => {
    const category = categoryNames.get(item.categoryId);
    if (!category) throw new Error(`Unknown category ${item.categoryId} in ${manifest.id}/${item.id}`);
    return {
      id: item.id,
      name: item.name,
      ...(item.description ? { description: item.description } : {}),
      category,
      categoryId: item.categoryId,
      unit: item.unit,
      price: kopecks(item.priceKopecks),
      kind: item.type === 'material' ? 'material' : 'work',
      ...(item.code ? { code: item.code } : {}),
    } satisfies CatalogItem;
  });

  const synonyms = rawSynonyms
    ? (synonymsSchema.parse(rawSynonyms).groups ?? synonymsSchema.parse(rawSynonyms).synonyms)
    : undefined;

  return {
    id: manifest.id,
    name: manifest.name,
    description: manifest.description,
    icon: manifest.icon,
    color: manifest.color,
    version: manifest.version,
    categories,
    items,
    ...(synonyms?.length ? { synonyms } : {}),
  };
}
