/** Деньги хранятся в целых копейках; бренд не даёт случайно передать рубли. */
export type Kopecks = number & { readonly __brand: 'Kopecks' };

export function kopecks(value: number): Kopecks {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError('Kopecks must be a non-negative safe integer');
  }
  return value as Kopecks;
}

export function rubles(value: number): Kopecks {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError('Rubles must be a non-negative finite number');
  }
  return kopecks(Math.round(value * 100));
}

export const ZERO: Kopecks = kopecks(0);

export function addMoney(left: Kopecks, right: Kopecks): Kopecks {
  const sum = left + right;
  if (!Number.isSafeInteger(sum)) throw new RangeError('Money overflow');
  return kopecks(sum);
}

export function multiplyMoney(price: Kopecks, quantity: number): Kopecks {
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new RangeError('Quantity must be a positive finite number');
  }
  const total = Math.round(price * quantity);
  if (!Number.isSafeInteger(total)) throw new RangeError('Money overflow');
  return kopecks(total);
}

export function formatMoney(value: Kopecks): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: value % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value / 100);
}
