import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { calculateTotals, type EstimateLine, estimateLineInputSchema, toEstimateLine } from './estimate';
import { kopecks } from './money';

const line = (patch: Partial<EstimateLine> = {}): EstimateLine => ({
  id: 'line-1',
  name: 'Монтаж радиатора',
  price: kopecks(400000),
  quantity: 1,
  kind: 'work',
  ...patch,
});

describe('calculateTotals', () => {
  it('считает работы и материалы отдельно', () => {
    const totals = calculateTotals(
      [line(), line({ id: 'm', price: kopecks(5000), quantity: 2, kind: 'material' })],
      0,
    );
    expect(totals.works).toBe(400000);
    expect(totals.materials).toBe(10000);
    expect(totals.total).toBe(410000);
  });

  it('применяет скидку только к работам', () => {
    const totals = calculateTotals(
      [line({ price: kopecks(10000) }), line({ id: 'm', price: kopecks(5000), kind: 'material' })],
      10,
    );
    expect(totals.discount).toBe(1000);
    expect(totals.materials).toBe(5000);
    expect(totals.total).toBe(14000);
  });

  it('ограничивает скидку диапазоном 0..100', () => {
    expect(calculateTotals([line()], 150).discountPercent).toBe(100);
    expect(calculateTotals([line()], -5).discountPercent).toBe(0);
    expect(calculateTotals([line()], 150).total).toBe(0);
  });

  it('не допускает отрицательный итог', () => {
    expect(calculateTotals([], 10).total).toBe(0);
  });

  it('соблюдает инвариант итога на случайных данных', () => {
    const money = fc.integer({ min: 0, max: 10_000_000 });
    const quantity = fc.double({ min: 0.5, max: 100, noNaN: true });
    const percent = fc.double({ min: 0, max: 100, noNaN: true });

    fc.assert(
      fc.property(money, quantity, percent, (price, amount, discount) => {
        const totals = calculateTotals([line({ price: kopecks(price), quantity: amount })], discount);
        expect(totals.total).toBe(totals.works - totals.discount + totals.materials);
        expect(totals.total).toBeGreaterThanOrEqual(0);
      }),
      { numRuns: 200 },
    );
  });
});

describe('toEstimateLine', () => {
  it('принимает корректный ввод', () => {
    const parsed = toEstimateLine({
      id: 'line-1',
      name: '  Монтаж  ',
      priceKopecks: 1000,
      quantity: 2,
      kind: 'work',
    });
    expect(parsed.name).toBe('Монтаж');
    expect(parsed.price).toBe(1000);
  });

  it('отклоняет отрицательную цену и пустое название', () => {
    expect(() =>
      toEstimateLine({ id: 'a', name: 'x', priceKopecks: -1, quantity: 1, kind: 'work' }),
    ).toThrow();
    expect(() =>
      toEstimateLine({ id: 'a', name: '   ', priceKopecks: 1, quantity: 1, kind: 'work' }),
    ).toThrow();
  });

  it('схема отклоняет неизвестный тип строки', () => {
    expect(
      estimateLineInputSchema.safeParse({ id: 'a', name: 'x', priceKopecks: 1, quantity: 1, kind: 'other' })
        .success,
    ).toBe(false);
  });
});
