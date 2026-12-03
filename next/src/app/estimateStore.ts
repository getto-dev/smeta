import { create } from 'zustand';
import type { CatalogItem } from '../domain/catalog';
import {
  createEmptyEstimate,
  createLineFromCatalog,
  type Estimate,
  type EstimateLine,
  normalizeQuantity,
} from '../domain/estimate';
import { kopecks } from '../domain/money';
import { nextEstimateNumber } from '../domain/number';
import { estimateRepository } from '../infrastructure/db/estimateRepository';

export type EstimateStatus = 'loading' | 'ready' | 'error';
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export type EstimateDetails = Partial<
  Pick<Estimate, 'title' | 'customer' | 'companyName' | 'date' | 'phone' | 'address' | 'notes'>
>;

interface RemovedLine {
  readonly line: EstimateLine;
  readonly index: number;
}

interface EstimateState {
  status: EstimateStatus;
  error: string | null;
  saveStatus: SaveStatus;
  estimate: Estimate | null;
  lastRemoved: RemovedLine | null;
  initialize: (profileId: string, profileName: string) => Promise<void>;
  addItem: (item: CatalogItem, quantity: number) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  updatePrice: (lineId: string, priceKopecks: number) => void;
  removeLine: (lineId: string) => void;
  undoRemove: () => void;
  setDiscount: (percent: number) => void;
  updateDetails: (patch: EstimateDetails) => void;
  clearLines: () => void;
  replaceEstimate: (estimate: Estimate) => void;
  flush: () => Promise<void>;
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let saveQueue: Promise<void> = Promise.resolve();
let initializing: Promise<void> | null = null;

const persist = async (estimate: Estimate): Promise<void> => {
  useEstimateStore.setState({ saveStatus: 'saving' });
  try {
    await estimateRepository.save(estimate);
    if (useEstimateStore.getState().estimate?.id === estimate.id) {
      useEstimateStore.setState({ saveStatus: 'saved', error: null });
    }
  } catch (cause) {
    useEstimateStore.setState({
      saveStatus: 'error',
      error: cause instanceof Error ? cause.message : 'Не удалось сохранить смету',
    });
  }
};

const scheduleSave = (estimate: Estimate): void => {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    saveQueue = saveQueue.then(() => persist(estimate));
  }, 250);
};

export const useEstimateStore = create<EstimateState>((set, get) => {
  const commit = (updater: (current: Estimate) => Estimate): void => {
    const current = get().estimate;
    if (!current) return;
    const next: Estimate = { ...updater(current), updatedAt: Date.now() };
    set({ estimate: next });
    scheduleSave(next);
  };

  return {
    status: 'loading',
    error: null,
    saveStatus: 'idle',
    estimate: null,
    lastRemoved: null,

    initialize: async (profileId, profileName) => {
      if (get().status === 'ready') return;
      if (initializing) return initializing;

      initializing = (async () => {
        try {
          const active = await estimateRepository.getActive();
          if (active) {
            set({ estimate: active, status: 'ready', error: null });
            return;
          }

          const numbers = await estimateRepository.listNumbers();
          const fresh = createEmptyEstimate(profileId, profileName, nextEstimateNumber(numbers));
          await estimateRepository.save(fresh);
          set({ estimate: fresh, status: 'ready', saveStatus: 'saved', error: null });
        } catch (cause) {
          set({
            status: 'error',
            error: cause instanceof Error ? cause.message : 'Не удалось открыть смету',
          });
        } finally {
          initializing = null;
        }
      })();

      return initializing;
    },

    addItem: (item, quantity) => {
      commit((current) => {
        const existing = current.items.find((line) => line.catalogId === item.id);
        if (existing) {
          return {
            ...current,
            items: current.items.map((line) =>
              line.id === existing.id
                ? { ...line, quantity: normalizeQuantity(line.quantity + quantity) }
                : line,
            ),
          };
        }
        return { ...current, items: [...current.items, createLineFromCatalog(item, quantity)] };
      });
    },

    updateQuantity: (lineId, quantity) => {
      commit((current) => ({
        ...current,
        items: current.items.map((line) =>
          line.id === lineId ? { ...line, quantity: normalizeQuantity(quantity) } : line,
        ),
      }));
    },

    updatePrice: (lineId, priceKopecks) => {
      if (!Number.isSafeInteger(priceKopecks) || priceKopecks < 0) return;
      commit((current) => ({
        ...current,
        items: current.items.map((line) =>
          line.id === lineId ? { ...line, price: kopecks(priceKopecks) } : line,
        ),
      }));
    },

    removeLine: (lineId) => {
      const current = get().estimate;
      if (!current) return;
      const index = current.items.findIndex((line) => line.id === lineId);
      if (index === -1) return;
      const line = current.items[index];
      if (!line) return;
      set({ lastRemoved: { line, index } });
      commit((value) => ({ ...value, items: value.items.filter((item) => item.id !== lineId) }));
    },

    undoRemove: () => {
      const removed = get().lastRemoved;
      if (!removed) return;
      set({ lastRemoved: null });
      commit((current) => {
        const items = [...current.items];
        items.splice(Math.min(removed.index, items.length), 0, removed.line);
        return { ...current, items };
      });
    },

    setDiscount: (percent) => {
      commit((current) => ({
        ...current,
        discountPercent: Math.min(100, Math.max(0, Number.isFinite(percent) ? percent : 0)),
      }));
    },

    updateDetails: (patch) => {
      commit((current) => ({ ...current, ...patch }));
    },

    clearLines: () => {
      commit((current) => ({ ...current, items: [], discountPercent: 0 }));
    },

    replaceEstimate: (estimate) => {
      set({ estimate, status: 'ready', lastRemoved: null, saveStatus: 'saving', error: null });
      scheduleSave(estimate);
    },

    flush: async () => {
      if (saveTimer) {
        clearTimeout(saveTimer);
        saveTimer = null;
        const estimate = get().estimate;
        if (estimate) saveQueue = saveQueue.then(() => persist(estimate));
      }
      await saveQueue;
    },
  };
});
