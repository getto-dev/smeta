import type { Estimate } from '../../domain/estimate';
import { fromStoredEstimate, storedEstimateSchema, toStoredEstimate } from '../../domain/estimate';
import { db } from './database';

const ACTIVE_KEY = 'activeEstimateId';

export class EstimateRepository {
  async getActive(): Promise<Estimate | null> {
    const setting = await db.settings.get(ACTIVE_KEY);
    if (!setting) return null;
    const stored = await db.estimates.get(setting.value);
    if (!stored) return null;
    const parsed = storedEstimateSchema.safeParse(stored);
    return parsed.success ? fromStoredEstimate(parsed.data) : null;
  }

  async save(estimate: Estimate): Promise<void> {
    const stored = toStoredEstimate(estimate);
    await db.transaction('rw', db.estimates, db.settings, async () => {
      await db.estimates.put(stored);
      await db.settings.put({ key: ACTIVE_KEY, value: estimate.id, updatedAt: Date.now() });
    });
  }

  async listNumbers(): Promise<string[]> {
    const estimates = await db.estimates.toArray();
    return estimates.map((estimate) => estimate.number).filter((number): number is string => Boolean(number));
  }

  async list(): Promise<Estimate[]> {
    const estimates = await db.estimates.orderBy('updatedAt').reverse().toArray();
    return estimates.map(fromStoredEstimate);
  }

  async setActive(estimateId: string): Promise<void> {
    await db.settings.put({ key: ACTIVE_KEY, value: estimateId, updatedAt: Date.now() });
  }

  async remove(estimateId: string): Promise<void> {
    await db.estimates.delete(estimateId);
    const active = await db.settings.get(ACTIVE_KEY);
    if (active?.value === estimateId) await db.settings.delete(ACTIVE_KEY);
  }
}

export const estimateRepository = new EstimateRepository();
