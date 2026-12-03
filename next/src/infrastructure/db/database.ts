import Dexie, { type EntityTable } from 'dexie';
import type { CatalogSnapshot } from '../../domain/catalog';
import type { StoredEstimate } from '../../domain/estimate';

export interface StoredSetting {
  key: string;
  value: string;
  updatedAt: number;
}

export interface StoredCatalogSnapshot {
  id: 'active';
  snapshot: CatalogSnapshot;
  savedAt: number;
}

/**
 * Локальная БД. Смета хранится агрегатом: для 500–5000 строк это быстрее
 * и проще транзакций по отдельным позициям.
 */
export class SmetaDatabase extends Dexie {
  estimates!: EntityTable<StoredEstimate, 'id'>;
  settings!: EntityTable<StoredSetting, 'key'>;
  catalogs!: EntityTable<StoredCatalogSnapshot, 'id'>;

  constructor(name = 'SmetaProNext') {
    super(name);
    this.version(1).stores({
      estimates: 'id, updatedAt, title',
      settings: 'key, updatedAt',
    });
    this.version(2).stores({
      estimates: 'id, updatedAt, title',
      settings: 'key, updatedAt',
      catalogs: 'id, savedAt',
    });
  }
}

export const db = new SmetaDatabase();
