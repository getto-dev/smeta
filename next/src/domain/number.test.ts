import { describe, expect, it } from 'vitest';
import { estimateNumberPrefix, getEstimateNumber, localDate, nextEstimateNumber } from './number';

describe('number', () => {
  it('строит префикс из даты', () => {
    expect(estimateNumberPrefix('2026-12-03')).toBe('261203');
    expect(estimateNumberPrefix('2026-01-09')).toBe('260109');
  });

  it('начинает нумерацию с 01', () => {
    expect(nextEstimateNumber([], '2026-12-03')).toBe('261203-01');
  });

  it('продолжает нумерацию за день', () => {
    expect(nextEstimateNumber(['261203-01', '261203-02'], '2026-12-03')).toBe('261203-03');
  });

  it('не смешивает номера разных дней', () => {
    expect(nextEstimateNumber(['261202-07', '261203-01'], '2026-12-03')).toBe('261203-02');
  });

  it('игнорирует мусор и не падает на пустом списке', () => {
    expect(nextEstimateNumber(['', 'не номер', '261203-01'], '2026-12-03')).toBe('261203-02');
  });

  it('возвращает сохранённый номер или номер по дате', () => {
    expect(getEstimateNumber({ date: '2026-12-03', number: '261203-05' })).toBe('261203-05');
    expect(getEstimateNumber({ date: '2026-12-03' })).toBe('261203-01');
  });

  it('даёт локальную дату без сдвига UTC', () => {
    expect(localDate(new Date(2026, 11, 3, 23, 30))).toBe('2026-12-03');
  });
});
