import { z } from 'zod';
import type { CatalogItem } from './catalog';
import { createId } from './id';
import { addMoney, type Kopecks, kopecks, multiplyMoney, ZERO } from './money';
import { localDate } from './number';

export type LineKind = 'work' | 'material';

export interface EstimateLine {
  readonly id: string;
  readonly catalogId?: string;
  readonly name: string;
  readonly description?: string;
  readonly category?: string;
  readonly categoryId?: string;
  readonly unit?: string;
  readonly price: Kopecks;
  readonly quantity: number;
  readonly kind: LineKind;
}

export interface EstimateTotals {
  readonly works: Kopecks;
  readonly materials: Kopecks;
  readonly discount: Kopecks;
  readonly discountPercent: number;
  readonly total: Kopecks;
  readonly lineCount: number;
}

export const ESTIMATE_SCHEMA_VERSION = 1 as const;

export interface Estimate {
  readonly schemaVersion: typeof ESTIMATE_SCHEMA_VERSION;
  readonly id: string;
  readonly number?: string;
  readonly title: string;
  readonly customer: string;
  readonly companyName: string;
  readonly date: string;
  readonly phone?: string;
  readonly address?: string;
  readonly notes?: string;
  readonly profileId: string;
  readonly profileName: string;
  readonly items: EstimateLine[];
  readonly discountPercent: number;
  readonly createdAt: number;
  readonly updatedAt: number;
}

export function normalizeQuantity(value: number, min = 0.5): number {
  if (!Number.isFinite(value)) return min;
  const rounded = Math.round(value * 100) / 100;
  return Math.max(min, rounded);
}

/** Скидка применяется только к работам; материалы не уменьшаются. */
export function calculateTotals(lines: readonly EstimateLine[], discountPercent: number): EstimateTotals {
  let works: Kopecks = ZERO;
  let materials: Kopecks = ZERO;

  for (const line of lines) {
    const lineTotal = multiplyMoney(line.price, line.quantity);
    if (line.kind === 'material') {
      materials = addMoney(materials, lineTotal);
    } else {
      works = addMoney(works, lineTotal);
    }
  }

  const percent = Number.isFinite(discountPercent) ? Math.min(100, Math.max(0, discountPercent)) : 0;
  const discount = kopecks(Math.round((works * percent) / 100));
  const totalValue = works - discount + materials;

  if (!Number.isSafeInteger(totalValue) || totalValue < 0) {
    throw new RangeError('Estimate total is out of range');
  }

  return {
    works,
    materials,
    discount,
    discountPercent: percent,
    total: kopecks(totalValue),
    lineCount: lines.length,
  };
}

export function createEmptyEstimate(profileId: string, profileName: string, number?: string): Estimate {
  const now = Date.now();
  return {
    schemaVersion: ESTIMATE_SCHEMA_VERSION,
    id: createId('estimate'),
    ...(number ? { number } : {}),
    title: '',
    customer: '',
    companyName: '',
    date: localDate(),
    phone: '',
    address: '',
    notes: '',
    profileId,
    profileName,
    items: [],
    discountPercent: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export function createLineFromCatalog(item: CatalogItem, quantity: number): EstimateLine {
  return {
    id: createId('line'),
    catalogId: item.id,
    name: item.name,
    ...(item.description ? { description: item.description } : {}),
    category: item.category,
    categoryId: item.categoryId,
    unit: item.unit,
    price: item.price,
    quantity: normalizeQuantity(quantity),
    kind: item.kind,
  };
}

export const estimateLineInputSchema = z.object({
  id: z.string().trim().min(1).max(128),
  name: z.string().trim().min(1).max(300),
  priceKopecks: z.number().int().nonnegative(),
  quantity: z.number().positive().max(1_000_000),
  kind: z.enum(['work', 'material']),
});

export type EstimateLineInput = z.infer<typeof estimateLineInputSchema>;

/** Граница ввода: валидируем данные и только затем создаём доменную строку. */
export function toEstimateLine(input: unknown): EstimateLine {
  const parsed = estimateLineInputSchema.parse(input);
  return {
    id: parsed.id,
    name: parsed.name,
    price: kopecks(parsed.priceKopecks),
    quantity: normalizeQuantity(parsed.quantity),
    kind: parsed.kind,
  };
}

const storedLineSchema = z.object({
  id: z.string().min(1),
  catalogId: z.string().optional(),
  name: z.string().min(1),
  description: z.string().optional(),
  category: z.string().optional(),
  categoryId: z.string().optional(),
  unit: z.string().optional(),
  priceKopecks: z.number().int().nonnegative(),
  quantity: z.number().positive(),
  kind: z.enum(['work', 'material']),
});

export const storedEstimateSchema = z.object({
  schemaVersion: z.literal(ESTIMATE_SCHEMA_VERSION),
  id: z.string().min(1),
  number: z.string().optional(),
  title: z.string(),
  customer: z.string(),
  companyName: z.string(),
  date: z.string(),
  phone: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
  profileId: z.string().min(1),
  profileName: z.string(),
  items: z.array(storedLineSchema),
  discountPercent: z.number().min(0).max(100),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export type StoredEstimate = z.infer<typeof storedEstimateSchema>;

export function toStoredEstimate(estimate: Estimate): StoredEstimate {
  return {
    schemaVersion: ESTIMATE_SCHEMA_VERSION,
    id: estimate.id,
    ...(estimate.number ? { number: estimate.number } : {}),
    title: estimate.title,
    customer: estimate.customer,
    companyName: estimate.companyName,
    date: estimate.date,
    ...(estimate.phone ? { phone: estimate.phone } : {}),
    ...(estimate.address ? { address: estimate.address } : {}),
    ...(estimate.notes ? { notes: estimate.notes } : {}),
    profileId: estimate.profileId,
    profileName: estimate.profileName,
    items: estimate.items.map((line) => ({
      id: line.id,
      ...(line.catalogId ? { catalogId: line.catalogId } : {}),
      name: line.name,
      ...(line.description ? { description: line.description } : {}),
      ...(line.category ? { category: line.category } : {}),
      ...(line.categoryId ? { categoryId: line.categoryId } : {}),
      ...(line.unit ? { unit: line.unit } : {}),
      priceKopecks: line.price,
      quantity: line.quantity,
      kind: line.kind,
    })),
    discountPercent: estimate.discountPercent,
    createdAt: estimate.createdAt,
    updatedAt: estimate.updatedAt,
  };
}

export function fromStoredEstimate(stored: StoredEstimate): Estimate {
  return {
    schemaVersion: ESTIMATE_SCHEMA_VERSION,
    id: stored.id,
    ...(stored.number ? { number: stored.number } : {}),
    title: stored.title,
    customer: stored.customer,
    companyName: stored.companyName,
    date: stored.date,
    ...(stored.phone ? { phone: stored.phone } : {}),
    ...(stored.address ? { address: stored.address } : {}),
    ...(stored.notes ? { notes: stored.notes } : {}),
    profileId: stored.profileId,
    profileName: stored.profileName,
    items: stored.items.map((line) => ({
      id: line.id,
      ...(line.catalogId ? { catalogId: line.catalogId } : {}),
      name: line.name,
      ...(line.description ? { description: line.description } : {}),
      ...(line.category ? { category: line.category } : {}),
      ...(line.categoryId ? { categoryId: line.categoryId } : {}),
      ...(line.unit ? { unit: line.unit } : {}),
      price: kopecks(line.priceKopecks),
      quantity: line.quantity,
      kind: line.kind,
    })),
    discountPercent: stored.discountPercent,
    createdAt: stored.createdAt,
    updatedAt: stored.updatedAt,
  };
}
