import { REMOTE_DATA_BASE } from '../../config';
import type { CatalogProfile, CatalogSnapshot, ProfileMeta } from '../../domain/catalog';
import { parseCatalogIndex, parseManifest, parseProfileCatalog } from '../../domain/catalog';
import { db } from '../db/database';

const BUNDLED_BASE = `${import.meta.env.BASE_URL}app-data/`;

const dirname = (path: string): string => path.slice(0, path.lastIndexOf('/') + 1);

async function fetchJson(base: string, path: string): Promise<unknown> {
  const response = await fetch(base + path, {
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    throw new Error(`Не удалось загрузить ${path} (${response.status})`);
  }
  return response.json();
}

export class CatalogRepository {
  private snapshot: CatalogSnapshot | null = null;
  private loading: Promise<CatalogSnapshot> | null = null;

  async load(): Promise<CatalogSnapshot> {
    if (this.snapshot) return this.snapshot;
    if (this.loading) return this.loading;

    this.loading = (async () => {
      const stored = await db.catalogs.get('active').catch(() => undefined);
      if (stored?.snapshot?.catalogs && stored.snapshot.profiles?.length) {
        this.snapshot = { ...stored.snapshot, source: 'downloaded' };
        return this.snapshot;
      }

      const bundled = await this.loadFromBase(BUNDLED_BASE, 'bundled');
      this.snapshot = bundled;
      return bundled;
    })().finally(() => {
      this.loading = null;
    });

    return this.loading;
  }

  getSnapshot(): CatalogSnapshot | null {
    return this.snapshot;
  }

  listProfiles(): ProfileMeta[] {
    return this.snapshot?.profiles ?? [];
  }

  getProfile(profileId: string): ProfileMeta | undefined {
    return this.snapshot?.profiles.find((profile) => profile.id === profileId);
  }

  getCatalog(profileId: string): CatalogProfile | undefined {
    return this.snapshot?.catalogs[profileId];
  }

  invalidate(): void {
    this.snapshot = null;
  }

  /** Скачивает каталог с GitHub, не применяя его: решение принимает вызывающий код. */
  async checkRemote(): Promise<CatalogSnapshot> {
    try {
      return await this.loadFromBase(REMOTE_DATA_BASE, 'downloaded');
    } catch (cause) {
      throw new Error(
        cause instanceof Error
          ? `Не удалось проверить обновления: ${cause.message}`
          : 'Не удалось проверить обновления',
        { cause },
      );
    }
  }

  async applyDownloaded(snapshot: CatalogSnapshot): Promise<void> {
    const stored: CatalogSnapshot = { ...snapshot, source: 'downloaded' };
    await db.catalogs.put({ id: 'active', snapshot: stored, savedAt: Date.now() });
    this.snapshot = stored;
  }

  async resetToBundled(): Promise<CatalogSnapshot> {
    await db.catalogs.delete('active');
    const bundled = await this.loadFromBase(BUNDLED_BASE, 'bundled');
    this.snapshot = bundled;
    return bundled;
  }

  private async loadFromBase(base: string, source: CatalogSnapshot['source']): Promise<CatalogSnapshot> {
    const index = parseCatalogIndex(await fetchJson(base, 'index.json'));
    const catalogs: Record<string, CatalogProfile> = {};
    const profiles: ProfileMeta[] = [];

    await Promise.all(
      index.profiles.map(async (entry) => {
        const manifest = parseManifest(await fetchJson(base, entry.manifest));
        const dir = dirname(entry.manifest);
        const [rawCatalog, rawCategories, rawSynonyms] = await Promise.all([
          fetchJson(base, dir + manifest.files.catalog),
          fetchJson(base, dir + manifest.files.categories),
          manifest.files.synonyms
            ? fetchJson(base, dir + manifest.files.synonyms)
            : Promise.resolve(undefined),
        ]);

        catalogs[manifest.id] = parseProfileCatalog(manifest, rawCatalog, rawCategories, rawSynonyms);
        profiles.push({
          id: manifest.id,
          name: manifest.name,
          description: manifest.description,
          icon: manifest.icon,
          color: manifest.color,
          itemCount: manifest.itemCount,
          version: manifest.version,
        });
      }),
    );

    profiles.sort((left, right) => left.name.localeCompare(right.name, 'ru'));

    return {
      dataVersion: index.dataVersion,
      profiles,
      catalogs,
      source,
      builtAt: new Date().toISOString(),
    };
  }
}

export const catalogRepository = new CatalogRepository();
