import { describe, expect, it } from 'vitest';
import type { Estimate } from '../../domain/estimate';
import { createEmptyEstimate, toEstimateLine } from '../../domain/estimate';
import { buildEstimateHtml, buildEstimateJson, parseEstimateFile } from './htmlService';

const estimate: Estimate = {
  ...createEmptyEstimate('plumbing', 'Сантехника', '261203-01'),
  title: 'Смета на монтаж',
  customer: 'Иван Петров',
  address: 'ул. Тестовая, 1',
  items: [
    toEstimateLine({ id: 'line-1', name: 'Труба <b>', priceKopecks: 25_000, quantity: 2, kind: 'work' }),
    toEstimateLine({ id: 'line-2', name: 'Радиатор', priceKopecks: 900_000, quantity: 1, kind: 'material' }),
  ],
  discountPercent: 10,
};

describe('HTML backup', () => {
  it('содержит смету, номер и итог', () => {
    const html = buildEstimateHtml(estimate);
    expect(html).toContain('261203-01');
    expect(html).toContain('Смета на монтаж');
    expect(html).toContain('Иван Петров');
    expect(html).toContain('Труба &lt;b&gt;');
    expect(html).toContain('Итого к оплате');
    expect(html).toContain('9 450');
  });

  it('экранирует закрывающий script в данных', () => {
    const dangerous: Estimate = {
      ...estimate,
      items: [
        toEstimateLine({
          id: 'x',
          name: '</script><script>alert(1)</script>',
          priceKopecks: 100,
          quantity: 1,
          kind: 'work',
        }),
      ],
    };
    const html = buildEstimateHtml(dangerous);
    expect(html).not.toContain('</script><script>alert(1)');
    expect(html).toContain('\\u003c/script');
  });

  it('восстанавливает смету из HTML без потерь', () => {
    const parsed = parseEstimateFile(buildEstimateHtml(estimate));
    expect(parsed.id).toBe(estimate.id);
    expect(parsed.number).toBe('261203-01');
    expect(parsed.customer).toBe('Иван Петров');
    expect(parsed.items).toHaveLength(2);
    expect(parsed.items[0]?.price).toBe(25_000);
    expect(parsed.discountPercent).toBe(10);
  });

  it('читает и чистый JSON', () => {
    const parsed = parseEstimateFile(buildEstimateJson(estimate));
    expect(parsed.items).toHaveLength(2);
  });

  it('отклоняет повреждённый файл', () => {
    expect(() => parseEstimateFile('<html>нет данных</html>')).toThrow(/Не удалось прочитать|не похож/);
  });
});
