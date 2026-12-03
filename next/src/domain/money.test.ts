import { describe, expect, it } from 'vitest';
import { addMoney, formatMoney, kopecks, multiplyMoney, rubles } from './money';

const normalize = (value: string) => value.replace(/\u00a0/g, ' ');

describe('money', () => {
  it('переводит рубли в копейки', () => {
    expect(rubles(1234.56)).toBe(123456);
    expect(rubles(0)).toBe(0);
  });

  it('округляет произведение до копейки', () => {
    expect(multiplyMoney(kopecks(101), 0.5)).toBe(51);
    expect(multiplyMoney(kopecks(3), 0.5)).toBe(2);
  });

  it('складывает без переполнения', () => {
    expect(addMoney(kopecks(100), kopecks(250))).toBe(350);
  });

  it('отклоняет отрицательные и нецелые значения', () => {
    expect(() => kopecks(-1)).toThrow(RangeError);
    expect(() => kopecks(1.5)).toThrow(RangeError);
    expect(() => rubles(Number.NaN)).toThrow(RangeError);
    expect(() => multiplyMoney(kopecks(100), 0)).toThrow(RangeError);
  });

  it('форматирует сумму по-русски', () => {
    expect(normalize(formatMoney(kopecks(400000)))).toContain('4 000');
    expect(normalize(formatMoney(kopecks(123456)))).toContain('1 234,56');
  });
});
